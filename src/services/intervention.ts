// src/services/intervention.ts

import {
  Client,
  CompteRendu,
  Intervention,
  Piece,
  SousStatut,
  Statut
} from '../types';
import { apiIntervention } from './api-intervention';
import { http } from './helperReseau';
import { verifierTransition } from './regles';
import {
  empilerAction,
  enregistrerInterventionsLocales,
  lireFile,
  lireInterventionsLocales,
} from '../offline/fileActions';
import { avecVerrou, ecrire, lire } from '../offline/stockage';
import { declencherSynchro } from '../offline/synchronisation';

// ---------------------------------------------------------------------------
// Types du contrat
// ---------------------------------------------------------------------------

export type DonneesStatut = {
  sousStatut?: SousStatut; // obligatoire pour INTERROMPUE (RG32)
  motifAbsence?: string;   // obligatoire pour CLIENT_ABSENT (RG11)
};

export type ResultatAction =
  | { ok: true; intervention: Intervention }
  | { ok: false; erreur: string }; // message en français, lisible par un technicien

// ---------------------------------------------------------------------------
// Helpers internes
// ---------------------------------------------------------------------------

const MAINTENANT = () => new Date().toISOString().slice(0, 19);

const ok = (i: Intervention): ResultatAction => ({ ok: true, intervention: i });
const ko = (erreur: string): ResultatAction => ({ ok: false, erreur });

async function mettreAJourCache(i: Intervention): Promise<void> {
  await avecVerrou('interventions', async () => {
    const locales = await lireInterventionsLocales<Intervention>();
    const autres = locales.filter((item) => item.id !== i.id);
    await enregistrerInterventionsLocales([...autres, i]);
  });
}

async function lireInterventionLocale(id: string): Promise<Intervention | null> {
  const locales = await lireInterventionsLocales<Intervention>();
  return locales.find((item) => item.id === id) ?? null;
}

async function persisterEtEmpiler(
  intervention: Intervention,
  typeAction: 'STATUT' | 'COMPTE_RENDU' | 'PIECES' | 'PHOTO' | 'SIGNATURE',
  payload: unknown
): Promise<void> {
  const clients = (await lire<Client[]>('clients')) ?? [];
  const clientNom = clients.find(
    (client) => client.id === intervention.clientId
  )?.nom;
  const payloadAvecContexte =
    payload && typeof payload === 'object'
      ? { ...payload, clientNom }
      : { valeur: payload, clientNom };

  await mettreAJourCache(intervention);
  await empilerAction(intervention.id, typeAction, payloadAvecContexte);
  declencherSynchro();
}

function dansPlageMultiJour(i: Intervention, jour: string): boolean {
  if (!i.dateDebut || !i.dateFin) return false;
  return i.dateDebut.slice(0, 10) <= jour && i.dateFin.slice(0, 10) >= jour;
}

// ---------------------------------------------------------------------------
// Lecture
// ---------------------------------------------------------------------------

/**
 * Interventions du jour pour un technicien donné.
 * Triées par heure prévue (RG04). Les chantiers multi-jours en cours
 * sont inclus même si leur dateHeurePrevue est passée (RG13).
 * Si l'API est injoignable, renvoie ce qui est en cache local (tâche 6).
 */
export async function getInterventionsDuJour(
  technicienId: string
): Promise<Intervention[]> {
  let toutes: Intervention[];
  try {
    toutes = await apiIntervention.toutes();
    toutes = await avecVerrou('interventions', async () => {
      const locales = await lireInterventionsLocales<Intervention>();
      const file = await lireFile();
      const idsEnAttente = new Set(
        file
          .filter((action) =>
            action.etat === 'EN_ATTENTE' ||
            action.etat === 'EN_COURS' ||
            action.etat === 'ERREUR'
          )
          .map((action) => action.interventionId)
      );
      const mergees = toutes.map((serveur) => {
        if (!idsEnAttente.has(serveur.id)) return serveur;
        return locales.find((locale) => locale.id === serveur.id) ?? serveur;
      });
      await enregistrerInterventionsLocales(mergees);
      return mergees;
    });

    try {
      const clients = await http.get<Client[]>('/clients');
      await ecrire('clients', clients);
    } catch {
      // Le cache des interventions reste utilisable même si le catalogue client échoue.
    }
  } catch (e) {
    // Si l'API est injoignable, on renvoie ce qui est en cache local (tâche 6).
    console.warn('[intervention] API injoignable :', (e as Error).message);
    toutes = await lireInterventionsLocales<Intervention>();
  }

  const jour = new Date().toISOString().slice(0, 10);
  return toutes
    .filter((i) => i.technicienIds.includes(technicienId))
    .filter(
      (i) => i.dateHeurePrevue.slice(0, 10) === jour || dansPlageMultiJour(i, jour)
    )
    .sort((a, b) => a.dateHeurePrevue.localeCompare(b.dateHeurePrevue));
}

/**
 * Une intervention par son id, ou null si introuvable.
 * Lecture locale d'abord, rafraîchissement réseau ensuite (tâche 6).
 */
export async function getIntervention(id: string): Promise<Intervention | null> {
  const locale = await lireInterventionLocale(id);
  const file = await lireFile();
  const modificationLocaleEnAttente = file.some(
    (action) =>
      action.interventionId === id &&
      (action.etat === 'EN_ATTENTE' ||
        action.etat === 'EN_COURS' ||
        action.etat === 'ERREUR')
  );
  if (modificationLocaleEnAttente) return locale;

  try {
    const intervention = await apiIntervention.parId(id);
    if (intervention) {
      await mettreAJourCache(intervention);
      return intervention;
    }
    return lireInterventionLocale(id);
  } catch {
    return lireInterventionLocale(id);
  }
}

/**
 * Un client par son id (pour afficher son nom et son téléphone dans la fiche).
 */
export async function getClient(id: string): Promise<Client | null> {
  try {
    const client = await http.get<Client>(`/clients/${id}`);
    const clients = (await lire<Client[]>('clients')) ?? [];
    await ecrire(
      'clients',
      [...clients.filter((item) => item.id !== client.id), client]
    );
    return client;
  } catch {
    const clients = (await lire<Client[]>('clients')) ?? [];
    return clients.find((client) => client.id === id) ?? null;
  }
}

/**
 * Catalogue des pièces disponibles (écran "pièces utilisées").
 */
export async function getPieces(): Promise<Piece[]> {
  try {
    const pieces = await http.get<Piece[]>('/pieces');
    await ecrire('pieces', pieces);
    return pieces;
  } catch {
    return (await lire<Piece[]>('pieces')) ?? [];
  }
}

// ---------------------------------------------------------------------------
// Actions — toutes renvoient ResultatAction
// ---------------------------------------------------------------------------

/**
 * Change le statut d'une intervention.
 * Les règles RG06 à RG13, RG20, RG32 sont vérifiées AVANT d'appliquer.
 * Vérifie la transition, applique les champs d'horodatage, enregistre côté serveur.
 * L'ordre est important :
 * 1. relire l'intervention depuis le serveur (pour éviter un écrasement),
 * 2. vérifier la règle,
 * 3. patch.
 */
export async function changerStatut(
  id: string,
  nouveau: Statut,
  donnees?: DonneesStatut
): Promise<ResultatAction> {
  const i = await getIntervention(id);
  if (!i) return ko('Intervention introuvable.');

  // Pour RG08, il faut la liste des interventions du technicien
  let autres: Intervention[] = [];
  try {
    const toutes = await apiIntervention.toutes();
    const technicienId = i.technicienIds[0];
    if (technicienId) {
      autres = toutes.filter((x) => x.technicienIds.includes(technicienId));
    }
  } catch {
    const locales = await lireInterventionsLocales<Intervention>();
    const technicienId = i.technicienIds[0];
    if (technicienId) {
      autres = locales.filter((x) => x.technicienIds.includes(technicienId));
    }
  }

  const v = verifierTransition(i, nouveau, donnees, new Date(), autres);
  if (!v.ok) return ko(v.erreur);

  const t = MAINTENANT();
  const maj: Intervention = { ...i, statut: nouveau };
  if (nouveau === 'EN_ROUTE') maj.heureDepart = t;
  if (nouveau === 'SUR_PLACE' || nouveau === 'CHANTIER_EN_COURS')
    maj.heureArrivee = t;
  if (nouveau === 'TERMINEE') maj.heureCloture = t;
  if (nouveau === 'CLIENT_ABSENT') maj.motifAbsence = donnees?.motifAbsence ?? null;
  if (nouveau === 'INTERROMPUE') maj.sousStatut = donnees?.sousStatut ?? null;

  await persisterEtEmpiler(maj, 'STATUT', { intervention: maj });
  return ok(maj);
}

/**
 * Enregistre (ou remplace) le compte rendu.
 * Autorisé uniquement au technicien affecté et si l'intervention est
 * SUR_PLACE ou CHANTIER_EN_COURS (RG14).
 */
export async function enregistrerCompteRendu(
  id: string,
  contenu: string
): Promise<ResultatAction> {
  const i = await getIntervention(id);
  if (!i) return ko('Intervention introuvable.');
  if (i.statut !== 'SUR_PLACE' && i.statut !== 'CHANTIER_EN_COURS') {
    return ko("Le compte rendu ne peut être saisi qu'une fois sur place.");
  }
  const cr: CompteRendu = { contenu, dateModification: MAINTENANT() };
  const maj = { ...i, compteRendu: cr };
  await persisterEtEmpiler(maj, 'COMPTE_RENDU', {
    contenu,
    dateModification: cr.dateModification,
  });
  return ok(maj);
}

/**
 * Ajoute une pièce utilisée. La quantité doit être > 0 (RG15).
 * Refusé si l'intervention est TERMINEE ou CLIENT_ABSENT (RG10/RG12).
 */
export async function ajouterPiece(
  id: string,
  pieceId: string,
  quantite: number
): Promise<ResultatAction> {
  if (!Number.isFinite(quantite) || quantite <= 0) {
    return ko('La quantité doit être strictement positive.');
  }
  const i = await getIntervention(id);
  if (!i) return ko('Intervention introuvable.');
  if (i.statut === 'TERMINEE' || i.statut === 'CLIENT_ABSENT') {
    return ko('Cette intervention est clôturée.');
  }
  const catalogue = await getPieces();
  if (catalogue.length > 0 && !catalogue.some((p) => p.id === pieceId)) {
    return ko('Pièce inconnue dans le catalogue.');
  }
  const existante = i.piecesUtilisees.find((p) => p.pieceId === pieceId);
  const maj: Intervention = existante
    ? {
        ...i,
        piecesUtilisees: i.piecesUtilisees.map((p) =>
          p.pieceId === pieceId ? { ...p, quantite: p.quantite + quantite } : p
        ),
      }
    : { ...i, piecesUtilisees: [...i.piecesUtilisees, { pieceId, quantite }] };
  await persisterEtEmpiler(maj, 'PIECES', {
    piecesUtilisees: maj.piecesUtilisees,
  });
  return ok(maj);
}

/**
 * Retire une pièce avant clôture (RG16).
 */
export async function retirerPiece(
  id: string,
  pieceId: string
): Promise<ResultatAction> {
  const i = await getIntervention(id);
  if (!i) return ko('Intervention introuvable.');
  if (i.statut === 'TERMINEE' || i.statut === 'CLIENT_ABSENT') {
    return ko('Cette intervention est clôturée.');
  }
  const maj: Intervention = {
    ...i,
    piecesUtilisees: i.piecesUtilisees.filter((p) => p.pieceId !== pieceId),
  };
  await persisterEtEmpiler(maj, 'PIECES', {
    piecesUtilisees: maj.piecesUtilisees,
  });
  return ok(maj);
}

/**
 * Ajoute une photo. Maximum 50 par intervention (RG17).
 * Refusé si l'intervention est TERMINEE ou CLIENT_ABSENT.
 */
export async function ajouterPhoto(
  id: string,
  uri: string,
  type: 'AVANT' | 'APRES'
): Promise<ResultatAction> {
  if (!uri) return ko('Image manquante.');
  const i = await getIntervention(id);
  if (!i) return ko('Intervention introuvable.');
  if (i.statut !== 'SUR_PLACE' && i.statut !== 'CHANTIER_EN_COURS') {
    return ko("Les photos ne peuvent être prises qu'une fois sur place.");
  }
  if (i.photos.length >= 50) return ko('Maximum 50 photos par intervention.');
  const maj: Intervention = {
    ...i,
    photos: [
      ...i.photos,
      {
        id: `ph-${i.id}-${i.photos.length + 1}-${Date.now()}`,
        uri,
        type,
        horodatage: MAINTENANT(),
      },
    ],
  };
  await persisterEtEmpiler(maj, 'PHOTO', {
    photo: maj.photos[maj.photos.length - 1],
  });
  return ok(maj);
}

/**
 * Enregistre la signature du client. Si une signature est fournie,
 * elle ne doit pas être vide (RG18). Facultative en V1 (US10 en Could).
 */
export async function enregistrerSignature(
  id: string,
  imageBase64: string,
  nom?: string
): Promise<ResultatAction> {
  if (!imageBase64 || imageBase64.trim() === '') {
    return ko('La signature est vide.');
  }
  const i = await getIntervention(id);
  if (!i) return ko('Intervention introuvable.');
  if (i.statut === 'TERMINEE' || i.statut === 'CLIENT_ABSENT') {
    return ko('Cette intervention est clôturée.');
  }
  const maj: Intervention = {
    ...i,
    signature: { imageBase64, nomSignataire: nom, horodatage: MAINTENANT() },
  };
  await persisterEtEmpiler(maj, 'SIGNATURE', {
    signature: maj.signature,
  });
  return ok(maj);
}

/**
 * Clôture l'intervention. Vérifie RG20 :
 * - compte rendu obligatoire (non vide),
 * - signature non exigée en V1.
 * Renvoie une erreur explicite si un élément manque.
 */
export async function cloturer(id: string): Promise<ResultatAction> {
  return changerStatut(id, 'TERMINEE');
}