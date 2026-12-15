import type {
  Client,
  CompteRendu,
  Intervention,
  Piece,
  SousStatut,
  Statut,
} from '../types';
import { apiIntervention } from './api-intervention';
import { ErreurReseau, http, messageErreur } from './helperReseau';
import { estModifiable, verifierTransition } from './regles';

export type DonneesStatut = {
  sousStatut?: SousStatut;
  motifAbsence?: string;
};

export type ResultatAction =
  | { ok: true; intervention: Intervention }
  | { ok: false; erreur: string };

const ok = (intervention: Intervention): ResultatAction => ({
  ok: true,
  intervention,
});
const ko = (erreur: string): ResultatAction => ({ ok: false, erreur });

function horodatageLocal(date: Date): string {
  const pad = (valeur: number) => String(valeur).padStart(2, '0');
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  );
}

const MAINTENANT = () => horodatageLocal(new Date());

function dansPlageMultiJour(
  intervention: Intervention,
  debutJour: Date,
  debutJourSuivant: Date
): boolean {
  if (!intervention.dateDebut || !intervention.dateFin) return false;
  const debut = new Date(intervention.dateDebut);
  const fin = new Date(intervention.dateFin);
  return (
    !Number.isNaN(debut.getTime()) &&
    !Number.isNaN(fin.getTime()) &&
    debut < debutJourSuivant &&
    fin >= debutJour
  );
}

async function avecResultatAction(
  operation: () => Promise<ResultatAction>,
  messageParDefaut: string
): Promise<ResultatAction> {
  try {
    return await operation();
  } catch (erreur) {
    return ko(messageErreur(erreur, messageParDefaut));
  }
}

export async function getInterventionsDuJour(
  technicienId: string
): Promise<Intervention[]> {
  const maintenant = new Date();
  const debutJour = new Date(
    maintenant.getFullYear(),
    maintenant.getMonth(),
    maintenant.getDate()
  );
  const debutJourSuivant = new Date(
    maintenant.getFullYear(),
    maintenant.getMonth(),
    maintenant.getDate() + 1
  );

  const toutes = await apiIntervention.toutes();
  return toutes
    .filter((intervention) =>
      intervention.technicienIds.includes(technicienId)
    )
    .filter((intervention) => {
      const datePrevue = new Date(intervention.dateHeurePrevue);
      const prevueAujourdHui =
        !Number.isNaN(datePrevue.getTime()) &&
        datePrevue >= debutJour &&
        datePrevue < debutJourSuivant;
      return (
        prevueAujourdHui ||
        dansPlageMultiJour(intervention, debutJour, debutJourSuivant)
      );
    })
    .sort(
      (a, b) =>
        new Date(a.dateHeurePrevue).getTime() -
        new Date(b.dateHeurePrevue).getTime()
    );
}

export async function getIntervention(
  id: string
): Promise<Intervention | null> {
  return apiIntervention.parId(id);
}

export async function getClient(id: string): Promise<Client | null> {
  try {
    return await http.get<Client>(`/clients/${encodeURIComponent(id)}`);
  } catch (erreur) {
    if (erreur instanceof ErreurReseau && erreur.status === 404) return null;
    throw erreur;
  }
}

export async function getPieces(): Promise<Piece[]> {
  return http.get<Piece[]>('/pieces');
}

export async function changerStatut(
  id: string,
  nouveau: Statut,
  donnees?: DonneesStatut
): Promise<ResultatAction> {
  return avecResultatAction(async () => {
    const intervention = await apiIntervention.parId(id);
    if (!intervention) return ko('Intervention introuvable.');

    let autresInterventions: Intervention[] = [];
    if (nouveau === 'SUR_PLACE') {
      const technicienIds = new Set(intervention.technicienIds);
      autresInterventions = (await apiIntervention.toutes()).filter((autre) =>
        autre.technicienIds.some((technicienId) =>
          technicienIds.has(technicienId)
        )
      );
    }

    const verification = verifierTransition(
      intervention,
      nouveau,
      donnees,
      new Date(),
      autresInterventions
    );
    if (!verification.ok) return ko(verification.erreur);

    const horodatage = MAINTENANT();
    const miseAJour: Intervention = { ...intervention, statut: nouveau };
    if (nouveau === 'EN_ROUTE') miseAJour.heureDepart = horodatage;
    if (nouveau === 'SUR_PLACE' || nouveau === 'CHANTIER_EN_COURS') {
      miseAJour.heureArrivee = horodatage;
    }
    if (nouveau === 'TERMINEE') miseAJour.heureCloture = horodatage;
    if (nouveau === 'CLIENT_ABSENT') {
      miseAJour.motifAbsence = donnees?.motifAbsence ?? null;
    }
    if (nouveau === 'INTERROMPUE') {
      miseAJour.sousStatut = donnees?.sousStatut ?? null;
    }

    return ok(await apiIntervention.remplacer(id, miseAJour));
  }, "Impossible d'enregistrer le changement de statut.");
}

export async function enregistrerCompteRendu(
  id: string,
  contenu: string
): Promise<ResultatAction> {
  return avecResultatAction(async () => {
    const intervention = await apiIntervention.parId(id);
    if (!intervention) return ko('Intervention introuvable.');
    if (
      intervention.statut !== 'SUR_PLACE' &&
      intervention.statut !== 'CHANTIER_EN_COURS'
    ) {
      return ko("Le compte rendu ne peut être saisi qu'une fois sur place.");
    }

    const compteRendu: CompteRendu = {
      contenu,
      dateModification: MAINTENANT(),
    };
    return ok(
      await apiIntervention.remplacer(id, {
        ...intervention,
        compteRendu,
      })
    );
  }, "Impossible d'enregistrer le compte rendu.");
}

export async function ajouterPiece(
  id: string,
  pieceId: string,
  quantite: number
): Promise<ResultatAction> {
  return avecResultatAction(async () => {
    if (!Number.isFinite(quantite) || quantite <= 0) {
      return ko('La quantité doit être strictement positive.');
    }
    const intervention = await apiIntervention.parId(id);
    if (!intervention) return ko('Intervention introuvable.');
    if (!estModifiable(intervention)) {
      return ko('Cette intervention est clôturée.');
    }

    const catalogue = await getPieces();
    if (!catalogue.some((piece) => piece.id === pieceId)) {
      return ko('Pièce inconnue dans le catalogue.');
    }

    const pieceExistante = intervention.piecesUtilisees.find(
      (piece) => piece.pieceId === pieceId
    );
    const piecesUtilisees = pieceExistante
      ? intervention.piecesUtilisees.map((piece) =>
          piece.pieceId === pieceId
            ? { ...piece, quantite: piece.quantite + quantite }
            : piece
        )
      : [...intervention.piecesUtilisees, { pieceId, quantite }];

    return ok(
      await apiIntervention.remplacer(id, {
        ...intervention,
        piecesUtilisees,
      })
    );
  }, "Impossible d'ajouter la pièce.");
}

export async function retirerPiece(
  id: string,
  pieceId: string
): Promise<ResultatAction> {
  return avecResultatAction(async () => {
    const intervention = await apiIntervention.parId(id);
    if (!intervention) return ko('Intervention introuvable.');
    if (!estModifiable(intervention)) {
      return ko('Cette intervention est clôturée.');
    }

    return ok(
      await apiIntervention.remplacer(id, {
        ...intervention,
        piecesUtilisees: intervention.piecesUtilisees.filter(
          (piece) => piece.pieceId !== pieceId
        ),
      })
    );
  }, 'Impossible de retirer la pièce.');
}

export async function ajouterPhoto(
  id: string,
  uri: string,
  type: 'AVANT' | 'APRES'
): Promise<ResultatAction> {
  return avecResultatAction(async () => {
    if (!uri.trim()) return ko('Image manquante.');
    const intervention = await apiIntervention.parId(id);
    if (!intervention) return ko('Intervention introuvable.');
    if (
      intervention.statut !== 'SUR_PLACE' &&
      intervention.statut !== 'CHANTIER_EN_COURS'
    ) {
      return ko("Les photos ne peuvent être prises qu'une fois sur place.");
    }
    if (intervention.photos.length >= 50) {
      return ko('Maximum 50 photos par intervention.');
    }

    return ok(
      await apiIntervention.remplacer(id, {
        ...intervention,
        photos: [
          ...intervention.photos,
          {
            id: `ph-${intervention.id}-${intervention.photos.length + 1}-${Date.now()}`,
            uri,
            type,
            horodatage: MAINTENANT(),
          },
        ],
      })
    );
  }, "Impossible d'ajouter la photo.");
}

export async function enregistrerSignature(
  id: string,
  imageBase64: string,
  nom?: string
): Promise<ResultatAction> {
  return avecResultatAction(async () => {
    if (!imageBase64.trim()) return ko('La signature est vide.');
    const intervention = await apiIntervention.parId(id);
    if (!intervention) return ko('Intervention introuvable.');
    if (!estModifiable(intervention)) {
      return ko('Cette intervention est clôturée.');
    }

    return ok(
      await apiIntervention.remplacer(id, {
        ...intervention,
        signature: {
          imageBase64,
          nomSignataire: nom,
          horodatage: MAINTENANT(),
        },
      })
    );
  }, "Impossible d'enregistrer la signature.");
}

export async function cloturer(id: string): Promise<ResultatAction> {
  return changerStatut(id, 'TERMINEE');
}
