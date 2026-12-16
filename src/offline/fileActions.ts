// src/offline/fileActions.ts
// Gestion de la file d'actions à synchroniser avec le serveur.
// Les actions sont stockées dans AsyncStorage sous la clé 'file'.

import * as Crypto from 'expo-crypto';

import { ActionEnAttente, EtatAction, TypeAction } from '../types';
import { avecVerrou, ecrire, lire } from './stockage';

// Management of the local queue of actions to be synchronized with the server. 
// Actions are stored in AsyncStorage under the key 'file'.
// Each action has a unique ID, the intervention ID it relates to, the type of action, 
// a payload (unknown type), its state (pending, in progress, done, failed), and a timestamp.
// Possible states of an action are: 'EN_ATTENTE' (pending), 'EN_COURS' (in progress), 'ENVOYE' (sent), 'ERREUR' (error).

export const CLE_INTERVENTIONS = 'interventions';
export const CLE_FILE_ACTIONS = 'file';

export async function lireInterventionsLocales<T>(): Promise<T[]> {
  return (await lire<T[]>(CLE_INTERVENTIONS)) ?? [];
}

export async function enregistrerInterventionsLocales<T>(
  interventions: T[]
): Promise<void> {
  await ecrire(CLE_INTERVENTIONS, interventions);
}

export async function lireFile(): Promise<ActionEnAttente[]> {
  const file = (await lire<ActionEnAttente[]>(CLE_FILE_ACTIONS)) ?? [];
  return [...file].sort((a, b) => a.horodatage.localeCompare(b.horodatage));
}

export async function empilerAction(
  interventionId: string,
  typeAction: TypeAction,
  payload: unknown
): Promise<ActionEnAttente> {
  const action: ActionEnAttente = {
    id: Crypto.randomUUID(),
    interventionId,
    typeAction,
    payload,
    etat: 'EN_ATTENTE',
    horodatage: new Date().toISOString(),
    tentatives: 0,
  };

  await avecVerrou(CLE_FILE_ACTIONS, async () => {
    const file = await lireFile();
    await ecrire(CLE_FILE_ACTIONS, [...file, action].sort((a, b) =>
      a.horodatage.localeCompare(b.horodatage)
    ));
  });
  return action;
}

// Update the state of an action in the queue.
export async function mettreAJourAction(
  actionId: string,
  etat: EtatAction,
  tentatives?: number
): Promise<void> {
  await avecVerrou(CLE_FILE_ACTIONS, async () => {
    const file = await lireFile();
    await ecrire(
      CLE_FILE_ACTIONS,
      file.map((action) =>
        action.id === actionId
          ? {
              ...action,
              etat,
              tentatives:
                tentatives === undefined ? action.tentatives : tentatives,
            }
          : action
      )
    );
  });
}
