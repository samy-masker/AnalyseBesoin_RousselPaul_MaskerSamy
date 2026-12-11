// ============================================================
// FAUSSES DONNÉES, UNIQUEMENT POUR DÉVELOPPER L'ÉCRAN D'ACCUEIL.
// Quand le contrat de Paul (src/services/interventions.ts) sera disponible,
// on supprimera ce fichier et l'écran lira les vraies interventions.
// ============================================================
import type { StatutCle } from '../../theme';

// Forme d'une intervention de test (version réduite, juste ce que l'Accueil affiche).
export type InterventionTest = {
  id: string;
  heure: string;         // heure prévue, ex. "08:00"
  titre: string;         // type d'intervention
  client: string;
  ville: string;
  statut: StatutCle;
  depuisHeure?: string;  // heure du dernier changement de statut (le "?" = facultatif)
};

// Une liste (tableau) d'interventions. On la remplace par [] pour tester l'état "vide".
export const INTERVENTIONS_TEST: InterventionTest[] = [
  { id: '1', heure: '08:00', titre: 'Entretien chaudière', client: 'Mme Lefèvre', ville: 'Lyon 3e', statut: 'TERMINEE' },
  { id: '2', heure: '10:15', titre: 'Panne PAC', client: 'M. Garnier', ville: 'Lyon 8e', statut: 'CLIENT_ABSENT' },
  { id: '3', heure: '11:30', titre: 'Dépannage chaudière gaz', client: 'Mme Benoit', ville: 'Lyon 7e', statut: 'SUR_PLACE', depuisHeure: '11:24' },
  { id: '4', heure: '14:00', titre: 'Mise en service clim', client: 'M. Rey', ville: 'Bron', statut: 'PLANIFIEE' },
  { id: '5', heure: '16:00', titre: 'Entretien PAC', client: 'Mme Roux', ville: 'Villeurbanne', statut: 'PLANIFIEE' },
];

// Autres informations provisoires.
export const FIN_PREVUE_TEST = '17:30';
export const ACTIONS_EN_ATTENTE_TEST = 2; // actions pas encore envoyées au serveur
export const HORS_LIGNE_TEST = true;      // true = le téléphone n'a pas de réseau
export const INITIALES_TEST = 'AR';       // initiales du technicien connecté
