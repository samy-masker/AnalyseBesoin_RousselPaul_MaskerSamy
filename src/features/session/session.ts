// ============================================================
// SESSION : retient QUI est connecté pendant que l'appli tourne.
// La connexion (écran connexion.tsx) enregistre le technicien ici ;
// les autres écrans (Accueil, Planning...) le relisent.
// Pour l'instant la mémoire est vidée si on ferme l'appli : le stockage durable
// (rester connecté la journée) viendra avec le travail de Paul sur le hors ligne.
// ============================================================
import type { Technicien } from '../../types';

// "let" = une variable qu'on peut réassigner (contrairement à "const").
// "Technicien | null" : soit un technicien, soit rien (personne de connecté).
let technicienConnecte: Technicien | null = null;
// Moment de la connexion (affiché dans le profil). "Date | null" : une date, ou rien si personne n'est connecté.
let heureConnexion: Date | null = null;

export function definirTechnicien(technicien: Technicien | null): void {
  technicienConnecte = technicien;
  heureConnexion = technicien ? new Date() : null; // new Date() = maintenant
}

export function getHeureConnexion(): Date | null {
  return heureConnexion;
}

// Identifiant du technicien connecté (ex. "t1"), ou un texte vide si personne.
// "?." = "si technicienConnecte existe, prends son id, sinon undefined" ; "??" = "sinon, utilise ceci".
export function getTechnicienId(): string {
  return technicienConnecte?.id ?? '';
}

// Initiales pour la pastille en haut à gauche : "Alain Rousseau" -> "AR".
export function getInitiales(): string {
  if (!technicienConnecte) return '';
  // charAt(0) = la première lettre (renvoie un texte vide si le mot est vide)
  return (technicienConnecte.prenom.charAt(0) + technicienConnecte.nom.charAt(0)).toUpperCase();
}

// Nom complet pour la fiche ("Alain Rousseau"), ou un texte vide si personne n'est connecté.
export function getNomComplet(): string {
  if (!technicienConnecte) return '';
  return `${technicienConnecte.prenom} ${technicienConnecte.nom}`;
}
