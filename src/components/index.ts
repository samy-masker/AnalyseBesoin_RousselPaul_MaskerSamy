// ============================================================
// POINT D'ENTRÉE DU DOSSIER "components".
// Quand un écran écrit : import { BoutonPrincipal } from '../components'
// TypeScript lit ce fichier, qui liste tous les composants disponibles.
// Ça évite d'écrire un import par fichier dans chaque écran.
// "export { X } from './X'" signifie : "j'ai X dans le fichier ./X, je le rends disponible ici".
// ============================================================
export { BoutonPrincipal } from './BoutonPrincipal';
export { BoutonSecondaire } from './BoutonSecondaire';
export { BadgeStatut } from './BadgeStatut';
export { LigneIntervention } from './LigneIntervention';
export { EnteteAppli } from './EnteteAppli';
export { FriseStatut } from './FriseStatut';
export { LigneChoix } from './LigneChoix';
