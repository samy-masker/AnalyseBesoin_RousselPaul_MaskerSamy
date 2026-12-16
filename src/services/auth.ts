// src/services/auth.ts


import { Technicien } from '../types';
import { apiAuth } from './api-auth';

export type ResultatConnexion =
  | { ok: true; technicien: Technicien }
  | { ok: false; erreur: string };

const attendre = (ms: number) =>
  new Promise<void>((r) => setTimeout(r, ms));

export async function seConnecter(
  identifiant: string,
  motDePasse: string
): Promise<ResultatConnexion> {
  await attendre(300);
  if (!identifiant.trim() || !motDePasse.trim()) {
    return { ok: false, erreur: 'Identifiant et mot de passe obligatoires.' };
  }

  let utilisateur;
  try {
    utilisateur = await apiAuth.parIdentifiant(identifiant);
  } catch (e) {
    return {
      ok: false,
      erreur: 'Impossible de joindre le serveur.',
    };
  }
  if (!utilisateur) {
    return { ok: false, erreur: 'Identifiant inconnu.' };
  }
  if (utilisateur.motDePasse !== motDePasse) {
    return { ok: false, erreur: 'Mot de passe incorrect.' };
  }

  const { motDePasse: _ignore, ...technicien } = utilisateur;
  return { ok: true, technicien };
}

export async function seDeconnecter(): Promise<void> {

}

export async function getTechnicienCourant(): Promise<Technicien | null> {
  return null;
}