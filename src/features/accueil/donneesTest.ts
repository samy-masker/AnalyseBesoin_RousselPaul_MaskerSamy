// ============================================================
// FAUSSES DONNÉES, UNIQUEMENT POUR DÉVELOPPER LES ÉCRANS (Accueil, Planning).
// Quand le contrat de Paul (src/services/intervention.ts) sera branché,
// on supprimera ce fichier et les écrans liront les vraies interventions.
// ============================================================
import type { StatutCle } from '../../theme';

// Forme d'une intervention de test (version réduite, juste ce que les écrans affichent).
export type InterventionTest = {
  id: string;
  heure: string;         // heure de début prévue, ex. "08:00"
  fin: string;           // heure de fin prévue, ex. "09:15"
  titre: string;         // type d'intervention
  client: string;
  adresse: string;       // adresse complète
  ville: string;         // adresse courte
  statut: StatutCle;
  depuisHeure?: string;  // heure du dernier changement de statut (le "?" = facultatif)
};

// Une liste (tableau) d'interventions. On la remplace par [] pour tester l'état "vide".
export const INTERVENTIONS_TEST: InterventionTest[] = [
  { id: '1', heure: '08:00', fin: '09:15', titre: 'Entretien chaudière', client: 'Mme Lefèvre', adresse: '12 rue des Lilas, Lyon 3e', ville: 'Lyon 3e', statut: 'TERMINEE' },
  { id: '2', heure: '10:15', fin: '11:00', titre: 'Panne PAC', client: 'M. Garnier', adresse: '5 rue Garibaldi, Lyon 8e', ville: 'Lyon 8e', statut: 'CLIENT_ABSENT' },
  { id: '3', heure: '11:30', fin: '13:15', titre: 'Dépannage chaudière gaz', client: 'Mme Benoit', adresse: '27 av. Berthelot, Lyon 7e', ville: 'Lyon 7e', statut: 'SUR_PLACE', depuisHeure: '11:24' },
  { id: '4', heure: '14:00', fin: '15:30', titre: 'Mise en service clim', client: 'M. Rey', adresse: '8 rue Centrale, Bron', ville: 'Bron', statut: 'PLANIFIEE' },
  { id: '5', heure: '16:00', fin: '17:00', titre: 'Entretien PAC', client: 'Mme Roux', adresse: '3 rue Zola, Villeurbanne', ville: 'Villeurbanne', statut: 'PLANIFIEE' },
];

// Autres informations provisoires.
export const FIN_PREVUE_TEST = '17:30';
export const ACTIONS_EN_ATTENTE_TEST = 2; // actions pas encore envoyées au serveur
export const HORS_LIGNE_TEST = true;      // true = le téléphone n'a pas de réseau
export const INITIALES_TEST = 'AR';       // initiales du technicien connecté
