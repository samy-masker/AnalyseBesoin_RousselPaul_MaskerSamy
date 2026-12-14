// ============================================================
// THÈME DE L'APPLICATION
// Toutes les couleurs, tailles de texte et espaces sont ici.
// Les écrans n'écrivent JAMAIS une couleur "en dur" : ils importent ce fichier.
// Pour changer le look de l'appli, on ne modifie donc qu'un seul endroit.
// Source : docs/design.md (sections 4, 5 et 6)
// ============================================================
//
// POUR LIRE CE FICHIER
// - Une ligne qui commence par // est un commentaire : l'ordinateur l'ignore.
// - "export" rend une valeur utilisable dans les autres fichiers (grâce à "import").
// - "const" crée une valeur qu'on ne réassignera pas.
// - { clé: valeur, ... } est un "objet". On lit une valeur avec un point : couleurs.flamme.
// - "as const" dit à TypeScript que ces valeurs sont figées (il retient le texte exact,
//   par exemple '700', et pas "n'importe quel texte"). Nécessaire pour fontWeight.

import type { Statut } from '../types'; // le type des statuts est défini par Paul (src/types)

// ---------- COULEURS ----------
// Format #RRGGBB : rouge, vert, bleu en hexadécimal (comme dans Figma).
export const couleurs = {
  bleuNuit: '#14213D',               // en-têtes, onglet actif
  bleuNuitClair: '#22335A',          // fond du sélecteur Jour / Semaine
  texteSecondaireSurNuit: '#B8C2D6', // petits textes sur fond bleu nuit
  flamme: '#C2410C',                 // bouton principal, intervention active
  flammeClair: '#FF9B6A',            // accents sur fond bleu nuit
  ambreClair: '#FFB547',             // mot "Hors ligne" sur fond bleu nuit
  fond: '#F2F3F5',                   // fond des écrans
  surface: '#FFFFFF',                // panneaux et listes
  encre: '#16202E',                  // texte principal
  encreSecondaire: '#5B6670',        // texte d'appoint
  contour: '#767F88',                // bordure des boutons secondaires et champs
  contourSurNuit: '#8792A8',         // étapes à venir de la frise de statut
  separateur: '#E3E6EA',             // traits fins entre deux lignes
  information: '#1F4E8C',            // liens
  rouge: '#A3261D',                  // erreurs
  vert: '#1F6B45',                   // éléments validés (coche du compte rendu)
} as const;

// ---------- TEXTES ----------
// Police du système (SF Pro sur iPhone, Roboto sur Android) : on n'en précise pas.
// fontSize = taille du texte, lineHeight = hauteur de ligne, fontWeight = épaisseur
// ('400' normal, '600' demi-gras, '700' gras).
// Jamais de texte courant en dessous de 16 (lisibilité en extérieur).
// Dans un écran : style={{ ...typo.corps }}. Les trois points "..." copient
// tous les réglages de typo.corps dans le style.
export const typo = {
  nomClient: { fontSize: 28, lineHeight: 32, fontWeight: '700' },
  chiffreCle: { fontSize: 36, lineHeight: 38, fontWeight: '700' },
  titreBarre: { fontSize: 19, lineHeight: 24, fontWeight: '700' },
  titreSection: { fontSize: 20, lineHeight: 26, fontWeight: '700' },
  corpsFort: { fontSize: 16, lineHeight: 21, fontWeight: '600' },
  corps: { fontSize: 16, lineHeight: 22, fontWeight: '400' },
  bouton: { fontSize: 17, lineHeight: 22, fontWeight: '700' },
  legende: { fontSize: 14, lineHeight: 19, fontWeight: '400' },
  petiteLegende: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
} as const;

// ---------- ESPACES ET TAILLES ----------
// Unité de base : 4 px. On utilise toujours ces valeurs, jamais un nombre au hasard.
export const espace = { xs: 4, s: 8, m: 12, l: 16, xl: 20, xxl: 24, xxxl: 32, geant: 48 } as const;
export const rayons = { panneau: 14, interne: 10 } as const; // arrondi des coins
export const tailles = {
  cibleMin: 48,        // zone tactile minimale (utilisation avec des gants)
  boutonPrincipal: 56, // hauteur du bouton principal
  ligneMin: 58,        // hauteur minimale d'une ligne de liste
} as const;

// ---------- STATUTS ----------
// Les 7 statuts d'une intervention (règles de gestion RG06 à RG32).
// Un statut s'affiche TOUJOURS avec son symbole ET son texte, jamais avec la couleur seule.
//
// "type" crée un type : la liste des valeurs autorisées. "|" se lit "ou".
// Si on écrit un statut qui n'existe pas, TypeScript affiche une erreur avant même de lancer l'appli.
// On réutilise le type de Paul : une seule définition des statuts dans tout le projet.
export type StatutCle = Statut;

// Pour chaque statut : libelle = texte affiché, couleur = texte et symbole,
// fond = fond du créneau dans le planning, symbole = nom de l'icône (famille Ionicons).
// "Record<StatutCle, ...>" : un tableau qui DOIT avoir une entrée pour chacun des 7 statuts
// (TypeScript prévient si on en oublie un).
export const statuts: Record<
  StatutCle,
  { libelle: string; couleur: string; fond: string; symbole: string }
> = {
  PLANIFIEE: { libelle: 'Planifiée', couleur: '#1F4E8C', fond: '#E4ECF7', symbole: 'ellipse-outline' },
  EN_ROUTE: { libelle: 'En route', couleur: '#C2410C', fond: '#C2410C', symbole: 'arrow-forward-circle-outline' },
  SUR_PLACE: { libelle: 'Sur place', couleur: '#C2410C', fond: '#C2410C', symbole: 'radio-button-on' },
  CHANTIER_EN_COURS: { libelle: 'Chantier en cours', couleur: '#6D3FA6', fond: '#EEE7F7', symbole: 'contrast-outline' },
  TERMINEE: { libelle: 'Terminée', couleur: '#1F6B45', fond: '#ECEEF1', symbole: 'checkmark-circle-outline' },
  CLIENT_ABSENT: { libelle: 'Client absent', couleur: '#8A5A00', fond: '#FBF0DC', symbole: 'remove-circle-outline' },
  INTERROMPUE: { libelle: 'Interrompue', couleur: '#A3261D', fond: '#F8E4E2', symbole: 'pause-circle-outline' },
};
