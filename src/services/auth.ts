import * as SecureStore from 'expo-secure-store';
import type { Technicien } from '../types';
import { apiAuth } from './api-auth';
import { messageErreur } from './helperReseau';

const CLE_TOKEN = 'thermia-token';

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
    utilisateur = await apiAuth.parIdentifiant(identifiant.trim());
  } catch (erreur) {
    return {
      ok: false,
      erreur: messageErreur(erreur, 'Impossible de joindre le serveur.'),
    };
  }
  if (!utilisateur) {
    return { ok: false, erreur: 'Identifiant inconnu.' };
  }
  if (utilisateur.motDePasse !== motDePasse) {
    return { ok: false, erreur: 'Mot de passe incorrect.' };
  }

  const { motDePasse: _motDePasse, ...technicien } = utilisateur;
  try {
    await SecureStore.setItemAsync(CLE_TOKEN, technicien.token);
  } catch (erreur) {
    return {
      ok: false,
      erreur: `Connexion validée, mais impossible d'enregistrer la session : ${messageErreur(
        erreur,
        'erreur de stockage.'
      )}`,
    };
  }

  return { ok: true, technicien };
}

export async function seDeconnecter(): Promise<void> {
  await SecureStore.deleteItemAsync(CLE_TOKEN);
}

export async function getTechnicienCourant(): Promise<Technicien | null> {
  const token = await SecureStore.getItemAsync(CLE_TOKEN);
  if (!token) return null;

  const utilisateur = await apiAuth.parToken(token);
  if (!utilisateur) {
    await SecureStore.deleteItemAsync(CLE_TOKEN);
    return null;
  }

  const { motDePasse: _motDePasse, ...technicien } = utilisateur;
  return technicien;
}