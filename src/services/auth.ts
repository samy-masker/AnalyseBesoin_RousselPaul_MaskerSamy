// src/services/auth.ts
// Authentification du technicien. J1 : fausse (donnée en dur).
// J2 (tâche 4) : GET /techniciens + comparaison côté client + stockage du token.

import { Technicien } from '../types';
import { DEMO_TECHNICIEN } from './_doneesdemo';

export type ResultatConnexion =
  | { ok: true; technicien: Technicien }
  | { ok: false; erreur: string };

const attendre = (ms: number) =>
  new Promise<void>((r) => setTimeout(r, ms));

/**
 * Connexion du technicien. J1 : n'importe quel identifiant non vide
 * connecte Alain (pour que Samy code l'écran). J2 : vraie vérification.
 */
export async function seConnecter(
  identifiant: string,
  motDePasse: string
): Promise<ResultatConnexion> {
  await attendre(300);
  if (!identifiant.trim() || !motDePasse.trim()) {
    return { ok: false, erreur: 'Identifiant et mot de passe obligatoires.' };
  }
  // J1 : identifiants factices acceptés pour ne pas bloquer Samy.
  return { ok: true, technicien: { ...DEMO_TECHNICIEN } };
}

export async function seDeconnecter(): Promise<void> {
  await attendre(50);
  // J2 : vider le token stocké.
}

export async function getTechnicienCourant(): Promise<Technicien | null> {
  // J1 : renvoie toujours Alain. J2 : lit le token, fetch /techniciens/:id.
  return { ...DEMO_TECHNICIEN };
}