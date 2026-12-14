// src/services/_interventions.mock.ts
// Implémentation J1 (données en dur). Remplacée par l'API en tâche 4.
// Les règles ici sont volontairement simplifiées : la tâche 5 les
// déplacera dans regles.ts, avec tests.

import {
    Client,
    CompteRendu,
    Intervention,
    Photo,
    Piece,
    Signature,
    SousStatut,
    Statut,
} from '../types';
import {
    DEMO_CLIENTS,
    DEMO_INTERVENTIONS,
    DEMO_PIECES,
} from './_doneesdemo';
import type { DonneesStatut, ResultatAction } from './intervention';

// Petite latence réseau simulée pour que Samy voie les états de chargement.
const attendre = (ms: number) =>
  new Promise<void>((r) => setTimeout(r, ms));

const maintenant = (): string => new Date().toISOString().slice(0, 19);

const ok = (intervention: Intervention): ResultatAction => ({
  ok: true,
  intervention: { ...intervention },
});

const ko = (erreur: string): ResultatAction => ({ ok: false, erreur });

function trouver(id: string): Intervention | undefined {
  return DEMO_INTERVENTIONS.find((i) => i.id === id);
}

function estModifiable(i: Intervention): boolean {
  return i.statut !== 'TERMINEE' && i.statut !== 'CLIENT_ABSENT';
}

// ---------------------------------------------------------------------------
// Lecture
// ---------------------------------------------------------------------------

export async function getInterventionsDuJour(
  technicienId: string
): Promise<Intervention[]> {
  await attendre(150);
  return DEMO_INTERVENTIONS.filter((i) => i.technicienIds.includes(technicienId))
    .slice()
    .sort((a, b) => a.dateHeurePrevue.localeCompare(b.dateHeurePrevue))
    .map((i) => ({ ...i }));
}

export async function getIntervention(id: string): Promise<Intervention | null> {
  await attendre(50);
  const i = trouver(id);
  return i ? { ...i } : null;
}

export async function getClient(id: string): Promise<Client | null> {
  await attendre(30);
  return DEMO_CLIENTS.find((c) => c.id === id) ?? null;
}

export async function getPieces(): Promise<Piece[]> {
  await attendre(30);
  return DEMO_PIECES.map((p) => ({ ...p }));
}

// ---------------------------------------------------------------------------
// Règles simplifiées (tâche 5 les reprendra)
// ---------------------------------------------------------------------------

function verifierTransition(
  i: Intervention,
  nouveau: Statut,
  donnees: DonneesStatut | undefined,
  maintenantDate: Date
): { ok: true } | { ok: false; erreur: string } {
  // RG10 / RG12 : états verrouillés
  if (!estModifiable(i)) {
    return {
      ok: false,
      erreur: 'Cette intervention est clôturée et ne peut plus être modifiée.',
    };
  }

  const depuis = i.statut;
  const autorisee = (dep: Statut[], vers: Statut) =>
    dep.includes(depuis) && nouveau === vers;

  if (autorisee(['PLANIFIEE'], 'EN_ROUTE')) return { ok: true };
  if (autorisee(['PLANIFIEE', 'EN_ROUTE'], 'SUR_PLACE')) return { ok: true };
  if (
    autorisee(['PLANIFIEE', 'EN_ROUTE'], 'CHANTIER_EN_COURS') &&
    i.dateDebut &&
    i.dateFin
  ) {
    return { ok: true };
  }
  if (autorisee(['SUR_PLACE', 'CHANTIER_EN_COURS'], 'TERMINEE')) {
    if (!i.compteRendu || !i.compteRendu.contenu.trim()) {
      return {
        ok: false,
        erreur: 'Le compte rendu est obligatoire pour clôturer.',
      };
    }
    return { ok: true };
  }
  if (autorisee(['SUR_PLACE'], 'CLIENT_ABSENT')) {
    const limite = new Date(i.dateHeurePrevue).getTime() + 15 * 60 * 1000;
    if (maintenantDate.getTime() < limite) {
      return {
        ok: false,
        erreur:
          "Le client ne peut être déclaré absent que 15 minutes après l'heure prévue.",
      };
    }
    if (!donnees?.motifAbsence?.trim()) {
      return { ok: false, erreur: "Le motif d'absence est obligatoire." };
    }
    return { ok: true };
  }
  if (autorisee(['SUR_PLACE', 'CHANTIER_EN_COURS'], 'INTERROMPUE')) {
    if (!donnees?.sousStatut) {
      return {
        ok: false,
        erreur: "Le motif d'interruption est obligatoire.",
      };
    }
    return { ok: true };
  }

  return {
    ok: false,
    erreur: `Transition non autorisée depuis ${depuis} vers ${nouveau}.`,
  };
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

export async function changerStatut(
  id: string,
  nouveau: Statut,
  donnees?: DonneesStatut
): Promise<ResultatAction> {
  await attendre(100);
  const i = trouver(id);
  if (!i) return ko('Intervention introuvable.');

  const v = verifierTransition(i, nouveau, donnees, new Date());
  if (!v.ok) return ko(v.erreur);

  // RG08 : une seule SUR_PLACE à la fois pour le technicien
  if (nouveau === 'SUR_PLACE') {
    const technicienId = i.technicienIds[0];
    const dejaSurPlace = technicienId
      ? DEMO_INTERVENTIONS.find(
          (x) => x.id !== id && x.statut === 'SUR_PLACE' && x.technicienIds.includes(technicienId)
        )
      : undefined;
    if (dejaSurPlace) {
      return ko(
        `Une autre intervention est déjà « Sur place » (${dejaSurPlace.motif}). Terminez-la avant d'en démarrer une nouvelle.`
      );
    }
  }

  i.statut = nouveau;
  const t = maintenant();
  if (nouveau === 'EN_ROUTE') i.heureDepart = t;
  if (nouveau === 'SUR_PLACE' || nouveau === 'CHANTIER_EN_COURS')
    i.heureArrivee = t;
  if (nouveau === 'TERMINEE') i.heureCloture = t;
  if (nouveau === 'CLIENT_ABSENT') i.motifAbsence = donnees?.motifAbsence ?? null;
  if (nouveau === 'INTERROMPUE') i.sousStatut = donnees?.sousStatut ?? null;

  return ok(i);
}

export async function enregistrerCompteRendu(
  id: string,
  contenu: string
): Promise<ResultatAction> {
  await attendre(80);
  const i = trouver(id);
  if (!i) return ko('Intervention introuvable.');
  if (!estModifiable(i)) return ko('Cette intervention est clôturée.');
  if (i.statut !== 'SUR_PLACE' && i.statut !== 'CHANTIER_EN_COURS') {
    return ko('Le compte rendu ne peut être saisi qu\'une fois sur place.');
  }
  const cr: CompteRendu = { contenu, dateModification: maintenant() };
  i.compteRendu = cr;
  return ok(i);
}

export async function ajouterPiece(
  id: string,
  pieceId: string,
  quantite: number
): Promise<ResultatAction> {
  await attendre(80);
  const i = trouver(id);
  if (!i) return ko('Intervention introuvable.');
  if (!estModifiable(i)) return ko('Cette intervention est clôturée.');
  if (!Number.isFinite(quantite) || quantite <= 0) {
    return ko('La quantité doit être strictement positive.');
  }
  if (!DEMO_PIECES.some((p) => p.id === pieceId)) {
    return ko('Pièce inconnue dans le catalogue.');
  }
  const existante = i.piecesUtilisees.find((p) => p.pieceId === pieceId);
  if (existante) {
    existante.quantite += quantite;
  } else {
    i.piecesUtilisees.push({ pieceId, quantite });
  }
  return ok(i);
}

export async function retirerPiece(
  id: string,
  pieceId: string
): Promise<ResultatAction> {
  await attendre(50);
  const i = trouver(id);
  if (!i) return ko('Intervention introuvable.');
  if (!estModifiable(i)) return ko('Cette intervention est clôturée.');
  i.piecesUtilisees = i.piecesUtilisees.filter((p) => p.pieceId !== pieceId);
  return ok(i);
}

export async function ajouterPhoto(
  id: string,
  uri: string,
  type: 'AVANT' | 'APRES'
): Promise<ResultatAction> {
  await attendre(80);
  const i = trouver(id);
  if (!i) return ko('Intervention introuvable.');
  if (!estModifiable(i)) return ko('Cette intervention est clôturée.');
  if (i.statut !== 'SUR_PLACE' && i.statut !== 'CHANTIER_EN_COURS') {
    return ko('Les photos ne peuvent être prises qu\'une fois sur place.');
  }
  if (i.photos.length >= 50) {
    return ko('Maximum 50 photos par intervention.');
  }
  if (!uri) return ko('Image manquante.');
  const p: Photo = {
    id: `ph-${i.id}-${i.photos.length + 1}-${Date.now()}`,
    uri,
    type,
    horodatage: maintenant(),
  };
  i.photos.push(p);
  return ok(i);
}

export async function enregistrerSignature(
  id: string,
  imageBase64: string,
  nom?: string
): Promise<ResultatAction> {
  await attendre(80);
  const i = trouver(id);
  if (!i) return ko('Intervention introuvable.');
  if (!estModifiable(i)) return ko('Cette intervention est clôturée.');
  if (!imageBase64 || imageBase64.trim() === '') {
    return ko('La signature est vide.');
  }
  const s: Signature = {
    imageBase64,
    nomSignataire: nom,
    horodatage: maintenant(),
  };
  i.signature = s;
  return ok(i);
}

export async function cloturer(id: string): Promise<ResultatAction> {
  await attendre(100);
  const i = trouver(id);
  if (!i) return ko('Intervention introuvable.');
  if (i.statut === 'TERMINEE') return ko('Cette intervention est déjà terminée.');
  if (i.statut !== 'SUR_PLACE' && i.statut !== 'CHANTIER_EN_COURS') {
    return ko('Seule une intervention « Sur place » ou « Chantier en cours » peut être clôturée.');
  }
  if (!i.compteRendu || !i.compteRendu.contenu.trim()) {
    return ko('Le compte rendu est obligatoire pour clôturer.');
  }
  i.statut = 'TERMINEE';
  i.heureCloture = maintenant();
  return ok(i);
}

// ---------------------------------------------------------------------------
// Sous-statuts (réexport utilitaire pour Samy, si besoin d'afficher les choix)
// ---------------------------------------------------------------------------

export const SOUS_STATUTS_DISPO: SousStatut[] = [
  'TEMPS_INSUFFISANT',
  'PIECE_MANQUANTE',
  'PROBLEME_TECHNIQUE',
];