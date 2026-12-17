// src/services/api-intervention.ts
// Appels REST bruts vers json-server.
// La vérification des transitions est dans regles.ts, appelée par intervention.ts.

import { Intervention } from '../types';
import { ErreurReseau, http } from './helperReseau';

export const apiIntervention = {
  toutes: () => http.get<Intervention[]>('/interventions'),

  parId: async (id: string): Promise<Intervention | null> => {
    try {
      return await http.get<Intervention>(
        `/interventions/${encodeURIComponent(id)}`
      );
    } catch (erreur) {
      if (erreur instanceof ErreurReseau && erreur.status === 404) return null;
      throw erreur;
    }
  },

  /**
   * Remplace l'intervention entière côté serveur.
   * json-server PATCH accepte les objets imbriqués, mais pour les tableaux
   * (photos, piecesUtilisees) il REMPLACE, ce qui est ce qu'on veut :
   * notre état local est toujours autoritaire.
   */
  remplacer: (id: string, intervention: Intervention) =>
    http.patch<Intervention>(
      `/interventions/${encodeURIComponent(id)}`,
      intervention
    ),
};