import NetInfo from '@react-native-community/netinfo';

import { Intervention } from '../types';
import { http } from '../services/helperReseau';
import {
  lireInterventionsLocales,
  enregistrerInterventionsLocales,
  CLE_FILE_ACTIONS,
} from './fileActions';
import { ecrire, lire } from './stockage';
import { lireFile, mettreAJourAction } from './fileActions';

export type LigneMinimale = {
  id: string;
  statut: 'TERMINEE';
  heureCloture: string | null;
};

let synchronisationEnCours = false;
let ecouteurDemarre = false;

async function estEnLigne(): Promise<boolean> {
  const etat = await NetInfo.fetch();
  return etat.isConnected === true && etat.isInternetReachable !== false;
}

function payloadIntervention(actionPayload: unknown): Intervention | null {
  if (!actionPayload || typeof actionPayload !== 'object') return null;
  const payload = actionPayload as { intervention?: Intervention };
  return payload.intervention ?? null;
}

async function appliquerSurServeur(action: {
  id: string;
  interventionId: string;
  typeAction: 'STATUT' | 'COMPTE_RENDU' | 'PIECES' | 'PHOTO' | 'SIGNATURE';
  payload: unknown;
}): Promise<void> {
  try {
    await http.get(`/actionsRecues/${action.id}`);
  } catch {
    await http.post('/actionsRecues', {
      id: action.id,
      interventionId: action.interventionId,
      recueLe: new Date().toISOString(),
    });
  }

  const intervention = await http.get<Intervention>(
    `/interventions/${action.interventionId}`
  );
  const payload = action.payload as Record<string, unknown>;
  let maj: Intervention;

  switch (action.typeAction) {
    case 'STATUT': {
      maj = payloadIntervention(action.payload) ?? intervention;
      break;
    }
    case 'COMPTE_RENDU': {
      maj = {
        ...intervention,
        compteRendu: {
          contenu: String(payload.contenu ?? ''),
          dateModification: String(payload.dateModification ?? new Date().toISOString()),
        },
      };
      break;
    }
    case 'PIECES': {
      maj = {
        ...intervention,
        piecesUtilisees: payload.piecesUtilisees as Intervention['piecesUtilisees'],
      };
      break;
    }
    case 'PHOTO': {
      const photo = payload.photo as Intervention['photos'][number];
      maj = {
        ...intervention,
        photos: [...intervention.photos, photo].filter(
          (item, index, all) => all.findIndex((candidate) => candidate.id === item.id) === index
        ),
      };
      break;
    }
    case 'SIGNATURE': {
      maj = {
        ...intervention,
        signature: payload.signature as Intervention['signature'],
      };
      break;
    }
  }

  await http.patch<Intervention>(`/interventions/${action.interventionId}`, maj);
}

async function purgerSiTerminee(interventionId: string): Promise<void> {
  const file = await lireFile();
  const actions = file.filter((action) => action.interventionId === interventionId);
  if (actions.length === 0 || !actions.every((action) => action.etat === 'ENVOYE')) {
    return;
  }

  let serveur: Intervention;
  try {
    serveur = await http.get<Intervention>(`/interventions/${interventionId}`);
  } catch {
    return;
  }
  if (serveur.statut !== 'TERMINEE') return;

  const locales = await lireInterventionsLocales<Intervention>();
  const intervention = locales.find((item) => item.id === interventionId);
  if (!intervention) return;

  const lignes =
    (await lire<LigneMinimale[]>('lignesInterventions')) ?? [];
  await ecrire(
    'lignesInterventions',
    [
      ...lignes.filter((ligne) => ligne.id !== interventionId),
      {
        id: interventionId,
        statut: 'TERMINEE',
        heureCloture: serveur.heureCloture ?? intervention.heureCloture ?? null,
      },
    ]
  );
  await enregistrerInterventionsLocales(
    locales.filter((item) => item.id !== interventionId)
  );

  await ecrire(
    CLE_FILE_ACTIONS,
    file.filter((action) => action.interventionId !== interventionId)
  );
}

export async function synchroniser(): Promise<void> {
  if (synchronisationEnCours) return;
  if (!(await estEnLigne())) return;

  synchronisationEnCours = true;
  try {
    const file = await lireFile();
    for (const action of file) {
      if (action.etat !== 'EN_ATTENTE' && action.etat !== 'ERREUR') continue;

      await mettreAJourAction(action.id, 'EN_COURS');
      try {
        await appliquerSurServeur(action);
        await mettreAJourAction(action.id, 'ENVOYE');
      } catch (erreur) {
        const actuelle = await lireFile();
        const courante = actuelle.find((item) => item.id === action.id);
        await mettreAJourAction(
          action.id,
          'ERREUR',
          courante ? courante.tentatives + 1 : action.tentatives + 1
        );
        console.warn(
          `[sync] action ${action.id} en erreur:`,
          erreur instanceof Error ? erreur.message : erreur
        );
        break;
      }
    }

    const interventionsSynch = [
      ...new Set(
        (await lireFile())
          .filter((action) => action.etat === 'ENVOYE')
          .map((action) => action.interventionId)
      ),
    ];
    for (const interventionId of interventionsSynch) {
      await purgerSiTerminee(interventionId);
    }
  } finally {
    synchronisationEnCours = false;
  }
}

export async function relancerSynchro(): Promise<void> {
  await synchroniser();
}

export function declencherSynchro(): void {
  void synchroniser();
}

export function demarrerSynchronisationAutomatique(): void {
  if (ecouteurDemarre) return;
  ecouteurDemarre = true;
  NetInfo.addEventListener((etat) => {
    if (etat.isConnected && etat.isInternetReachable !== false) {
      declencherSynchro();
    }
  });
  declencherSynchro();
}
