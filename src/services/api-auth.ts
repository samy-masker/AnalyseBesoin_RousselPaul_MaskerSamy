// src/services/api-auth.ts
// Appels REST d'authentification. Comparaison du mot de passe côté client,
// acceptable uniquement parce que l'API est factice (ENF sécurité : le token
// seul est stocké côté mobile).

import { Technicien } from '../types';
import { http } from './helperReseau';

type TechnicienAPI = Technicien & { motDePasse: string };

export const apiAuth = {
  parIdentifiant: async (identifiant: string): Promise<TechnicienAPI | null> => {
    const liste = await http.get<TechnicienAPI[]>(
      `/techniciens?identifiant=${encodeURIComponent(identifiant)}`
    );
    return liste[0] ?? null;
  },

  parToken: async (token: string): Promise<TechnicienAPI | null> => {
    const liste = await http.get<TechnicienAPI[]>(
      `/techniciens?token=${encodeURIComponent(token)}`
    );
    return liste[0] ?? null;
  },
};