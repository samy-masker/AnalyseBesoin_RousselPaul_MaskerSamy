// ============================================================
// PETITS OUTILS pour afficher une intervention (heures, durée, adresse).
// Ce sont des fonctions "pures" : elles reçoivent une valeur, renvoient une autre,
// et ne changent rien ailleurs. Ça les rend faciles à comprendre et à tester.
// ============================================================
import type { Adresse, Intervention } from '../../types';

// Le modèle de données ne contient pas de durée ni d'heure de fin pour une intervention
// d'une journée (seulement l'heure de début). La maquette en affiche une : en attendant
// un vrai champ, on suppose 1 h 30. Si Paul ajoute un champ, on ne modifiera que cette partie.
export const DUREE_PAR_DEFAUT_MIN = 90;

// "2026-12-14T08:00:00" -> "08:00" (on garde les caractères 11 à 16 du texte).
export function heureDe(dateIso: string): string {
  return dateIso.slice(11, 16);
}

// Ajoute des minutes à une heure : ("14:00", 90) -> "15:30".
export function ajouterMinutes(heure: string, minutes: number): string {
  // "h = 0" : valeur par défaut si la case n'existe pas (règle stricte du tsconfig)
  const [h = 0, m = 0] = heure.split(':').map(Number);
  const total = h * 60 + m + minutes;
  const hh = Math.floor(total / 60) % 24; // Math.floor = arrondi vers le bas ; % 24 = on repart de 0 après minuit
  const mm = total % 60;                  // % = reste de la division (ex. 90 % 60 = 30)
  // padStart(2, '0') : complète avec des zéros devant ("8" -> "08")
  return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
}

// Heure de début et de fin prévues d'une intervention.
export function debutDe(i: Intervention): string {
  return heureDe(i.dateHeurePrevue);
}
export function finDe(i: Intervention): string {
  return ajouterMinutes(debutDe(i), DUREE_PAR_DEFAUT_MIN);
}

// 90 -> "1 h 30", 60 -> "1 h", 45 -> "45 min"
export function formaterDuree(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${String(m).padStart(2, '0')}`;
}

// { rue: "8 rue Pasteur", codePostal: "69500", ville: "Bron" } -> "8 rue Pasteur, 69500 Bron"
export function adresseComplete(a: Adresse): string {
  return `${a.rue}, ${a.codePostal} ${a.ville}`;
}

// "11:30" -> 690 (minutes depuis minuit). Pratique pour comparer ou placer des heures.
export function enMinutes(heure: string): number {
  const [h = 0, m = 0] = heure.split(':').map(Number);
  return h * 60 + m;
}

// 690 -> "11:30" (l'inverse de enMinutes).
export function enHeure(minutes: number): string {
  const hh = Math.floor(minutes / 60) % 24;
  const mm = minutes % 60;
  return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
}

// Un chantier de plusieurs jours est repéré par ses dates de début ET de fin (règle RG13 de Paul).
export function estChantier(i: Intervention): boolean {
  return Boolean(i.dateDebut && i.dateFin);
}

// Heure du dernier changement d'état : le départ si "En route", sinon l'arrivée. "" si inconnue.
export function depuisDe(i: Intervention): string {
  const brut = i.statut === 'EN_ROUTE' ? i.heureDepart : i.heureArrivee;
  return brut ? heureDe(brut) : '';
}

// Règle RG17 : au moins 2 photos (avant et après), au plus 50 par intervention.
export const PHOTOS_MIN = 2;
export const PHOTOS_MAX = 50;

// Motifs proposés quand le client est absent (maquette 06). Le service de Paul reçoit le texte choisi.
export const MOTIFS_ABSENCE = [
  'Personne ne répond',
  'Accès impossible',
  'Client injoignable au téléphone',
  'Autre motif',
];
