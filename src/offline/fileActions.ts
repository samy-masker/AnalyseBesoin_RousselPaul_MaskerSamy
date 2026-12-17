import * as Crypto from 'expo-crypto';

import { ActionEnAttente, EtatAction, TypeAction } from '../types';
import { avecVerrou, ecrire, lire } from './stockage';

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

export async function modifierFile(
  modifier: (file: ActionEnAttente[]) => ActionEnAttente[]
): Promise<ActionEnAttente[]> {
  return avecVerrou(CLE_FILE_ACTIONS, async () => {
    const file = await lireFile();
    const miseAJour = modifier(file);
    if (miseAJour !== file) {
      await ecrire(CLE_FILE_ACTIONS, miseAJour);
    }
    return miseAJour;
  });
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
