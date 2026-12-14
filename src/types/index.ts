// src/types/index.ts
// Types métier de Thermia Terrain.
// Source : docs/uml/04-classes.md + api/seed.js (tâche 1).
// Convention : les champs présents dans le JSON sont typés `X | null` quand ils peuvent être null en base.
// Les champs absents du JSON (ex. equipement non renseigné par le planificateur) sont `?`.

// ---------------------------------------------------------------------------
// Énumérations (valeurs exactes de l'UML et de la base)
// ---------------------------------------------------------------------------

export type Statut =
  | 'PLANIFIEE'
  | 'EN_ROUTE'
  | 'SUR_PLACE'
  | 'TERMINEE'
  | 'CLIENT_ABSENT'
  | 'INTERROMPUE'
  | 'CHANTIER_EN_COURS';

export type SousStatut =
  | 'TEMPS_INSUFFISANT'
  | 'PIECE_MANQUANTE'
  | 'PROBLEME_TECHNIQUE';

export type TypePhoto = 'AVANT' | 'APRES';

export type EtatAction = 'EN_ATTENTE' | 'EN_COURS' | 'ENVOYE' | 'ERREUR';

export type TypeAction =
  | 'STATUT'
  | 'COMPTE_RENDU'
  | 'PIECES'
  | 'PHOTO'
  | 'SIGNATURE';

// ---------------------------------------------------------------------------
// Entités métier
// ---------------------------------------------------------------------------

export interface Adresse {
  rue: string;
  complement?: string;
  codePostal: string;
  ville: string;
}

export interface Client {
  id: string;
  nom: string;
  telephone: string;
}

/**
 * Technicien tel que vu par l'application.
 * Volontairement SANS `motDePasse` : le mot de passe reste côté API factice,
 * l'appli ne stocke que le `token` (ENF sécurité, palier 5).
 */
export interface Technicien {
  id: string;
  nom: string;
  prenom: string;
  identifiant: string;
  token: string;
}

export interface Piece {
  id: string;
  reference: string;
  libelle: string;
  unite: string;
}

export interface PieceUtilisee {
  pieceId: string;
  quantite: number;
}

export interface Photo {
  id: string;
  uri: string;
  type: TypePhoto;
  horodatage: string; // ISO local, "YYYY-MM-DDTHH:mm:ss"
}

export interface Signature {
  imageBase64: string;
  nomSignataire?: string;
  horodatage: string;
}

export interface CompteRendu {
  contenu: string;
  dateModification: string;
}

/**
 * Une intervention sur le terrain.
 * Les dates sont des chaînes ISO locales "YYYY-MM-DDTHH:mm:ss" (cf. api/seed.js, pas de suffixe Z).
 * `dateDebut` / `dateFin` ne sont renseignées que pour les chantiers multi-jours (RG13).
 */
export interface Intervention {
  id: string;
  technicienIds: string[]; // RG03 : plusieurs techniciens possibles
  clientId: string;
  adresse: Adresse;
  motif: string;
  equipement?: string;
  consignesAcces?: string;
  dateHeurePrevue: string;
  dureePrevue: number; // Durée prévue en minutes
  dateDebut?: string | null;
  dateFin?: string | null;
  statut: Statut;
  sousStatut?: SousStatut | null;
  motifAbsence?: string | null;
  heureDepart?: string | null;
  heureArrivee?: string | null;
  heureCloture?: string | null;
  compteRendu?: CompteRendu | null;
  piecesUtilisees: PieceUtilisee[];
  photos: Photo[];
  signature?: Signature | null;
}

/**
 * Action en attente dans la file de synchronisation (tâche 6 et 7).
 * `payload` est `unknown` à dessein : chaque `typeAction` a sa propre forme,
 * le service de synchronisation sait quoi en faire.
 */
export interface ActionEnAttente {
  id: string; // actionId, généré côté mobile (expo-crypto)
  interventionId: string;
  typeAction: TypeAction;
  payload: unknown;
  etat: EtatAction;
  horodatage: string;
  tentatives: number;
}

// ---------------------------------------------------------------------------
// Constantes utilitaires
// ---------------------------------------------------------------------------

export const STATUTS: readonly Statut[] = [
  'PLANIFIEE',
  'EN_ROUTE',
  'SUR_PLACE',
  'TERMINEE',
  'CLIENT_ABSENT',
  'INTERROMPUE',
  'CHANTIER_EN_COURS',
] as const;

export const SOUS_STATUTS: readonly SousStatut[] = [
  'TEMPS_INSUFFISANT',
  'PIECE_MANQUANTE',
  'PROBLEME_TECHNIQUE',
] as const;

export const TYPES_PHOTO: readonly TypePhoto[] = ['AVANT', 'APRES'] as const;

export const ETATS_ACTION: readonly EtatAction[] = [
  'EN_ATTENTE',
  'EN_COURS',
  'ENVOYE',
  'ERREUR',
] as const;

export const TYPES_ACTION: readonly TypeAction[] = [
  'STATUT',
  'COMPTE_RENDU',
  'PIECES',
  'PHOTO',
  'SIGNATURE',
] as const;

/**
 * Libellés lisibles des statuts, pour les badges.
 * Samy peut s'en servir tel quel, ou fournir ses propres libellés dans le thème.
 */
export const LABELS_STATUT: Record<Statut, string> = {
  PLANIFIEE: 'Planifiée',
  EN_ROUTE: 'En route',
  SUR_PLACE: 'Sur place',
  TERMINEE: 'Terminée',
  CLIENT_ABSENT: 'Client absent',
  INTERROMPUE: 'Interrompue',
  CHANTIER_EN_COURS: 'Chantier en cours',
};

export const LABELS_SOUS_STATUT: Record<SousStatut, string> = {
  TEMPS_INSUFFISANT: 'Temps insuffisant',
  PIECE_MANQUANTE: 'Pièce manquante',
  PROBLEME_TECHNIQUE: 'Problème technique',
};

/**
 * Catégorie sémantique de chaque statut, indépendante des couleurs du thème. 
 * Samy associe `success` → son vert, etc.
 * Utile aussi pour ENF09 : « un statut n'est jamais indiqué par la couleur seule ».
 */
export type CategorieStatut =
  | 'neutre'
  | 'info'
  | 'succes'
  | 'attention'
  | 'danger';

export const CATEGORIE_STATUT: Record<Statut, CategorieStatut> = {
  PLANIFIEE: 'neutre',
  EN_ROUTE: 'info',
  SUR_PLACE: 'info',
  TERMINEE: 'succes',
  CLIENT_ABSENT: 'attention',
  INTERROMPUE: 'danger',
  CHANTIER_EN_COURS: 'attention',
};