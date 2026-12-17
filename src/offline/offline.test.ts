// src/offline/offline.test.ts
// Tests unitaires pour le stockage hors ligne et la synchronisation.

import type { Intervention } from '../types';
import {
  CLE_FILE_ACTIONS,
  empilerAction,
  enregistrerInterventionsLocales,
  lireFile,
  lireInterventionsLocales,
  mettreAJourAction,
} from './fileActions';
import { libelleAction } from './hooks';
import {
  avecVerrou,
  ecrire,
  lire,
  supprimer,
} from './stockage';
import { synchroniser } from './synchronisation';

const mockValeursAsyncStorage = new Map<string, string>();
let mockUuidCounter = 0;

// AsyncStorage est remplacé par une Map en mémoire pour simuler le stockage local.
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async (cle: string) => mockValeursAsyncStorage.get(cle) ?? null),
    setItem: jest.fn(async (cle: string, valeur: string) => {
      mockValeursAsyncStorage.set(cle, valeur);
    }),
    removeItem: jest.fn(async (cle: string) => {
      mockValeursAsyncStorage.delete(cle);
    }),
  },
}));

// Les identifiants générés sont déterministes pour vérifier facilement les reçus.
jest.mock('expo-crypto', () => ({
  randomUUID: jest.fn(() => `action-test-${++mockUuidCounter}`),
}));

const mockNetInfoFetch = jest.fn();
// NetInfo est contrôlé pour simuler les états en ligne et hors ligne.
jest.mock('@react-native-community/netinfo', () => ({
  __esModule: true,
  default: {
    fetch: (...args: unknown[]) => mockNetInfoFetch(...args),
    addEventListener: jest.fn(),
  },
}));

const mockHttpGet = jest.fn();
const mockHttpPost = jest.fn();
const mockHttpPatch = jest.fn();
// Les appels REST sont remplacés par des mocks : 
// les tests ne nécessitent pas de json-server et peuvent vérifier précisément l'ordre des opérations.
jest.mock('../services/helperReseau', () => ({
  http: {
    get: (...args: unknown[]) => mockHttpGet(...args),
    post: (...args: unknown[]) => mockHttpPost(...args),
    patch: (...args: unknown[]) => mockHttpPatch(...args),
  },
}));

function intervention(
  modifications: Partial<Intervention> = {}
): Intervention {
  return {
    id: 'i1',
    technicienIds: ['t1'],
    clientId: 'c1',
    adresse: {
      rue: '12 rue des Lilas',
      codePostal: '93100',
      ville: 'Montreuil',
    },
    motif: 'Entretien chaudière',
    dateHeurePrevue: '2026-12-16T10:00:00',
    dureePrevue: 60,
    statut: 'PLANIFIEE',
    piecesUtilisees: [],
    photos: [],
    ...modifications,
  };
}

beforeEach(() => {
  mockValeursAsyncStorage.clear();
  jest.clearAllMocks();
  mockUuidCounter = 0;
  mockNetInfoFetch.mockResolvedValue({
    isConnected: true,
    isInternetReachable: true,
  });
});

describe('stockage AsyncStorage', () => {
  // Vérifie les opérations JSON de base utilisées pour persister les données.
  it('écrit, lit et supprime une valeur JSON', async () => {
    await ecrire('test', { valeur: 42 });

    await expect(lire<{ valeur: number }>('test')).resolves.toEqual({
      valeur: 42,
    });

    await supprimer('test');
    await expect(lire('test')).resolves.toBeNull();
  });

  it('renvoie null quand le JSON est invalide', async () => {
    mockValeursAsyncStorage.set('test', '{ invalide');
    await expect(lire('test')).resolves.toBeNull();
  });

  it('sérialise les opérations avec avecVerrou', async () => {
    const ordre: number[] = [];

    await Promise.all([
      avecVerrou('cle', async () => {
        await new Promise((resolve) => setTimeout(resolve, 15));
        ordre.push(1);
      }),
      avecVerrou('cle', async () => {
        ordre.push(2);
      }),
    ]);

    expect(ordre).toEqual([1, 2]);
  });
});

describe('file hors ligne', () => {
  // Vérifie la création d'une ActionEnAttente avec son identifiant unique.
  it('empile une action unique et trie la file', async () => {
    const action = await empilerAction('i1', 'COMPTE_RENDU', {
      contenu: 'Travaux réalisés',
    });

    expect(action).toMatchObject({
      id: 'action-test-1',
      interventionId: 'i1',
      typeAction: 'COMPTE_RENDU',
      etat: 'EN_ATTENTE',
      tentatives: 0,
    });

    await expect(lireFile()).resolves.toHaveLength(1);
  });

  it('conserve plusieurs empilements sans perte', async () => {
    await Promise.all([
      empilerAction('i1', 'PHOTO', { uri: 'photo-1' }),
      empilerAction('i1', 'PHOTO', { uri: 'photo-2' }),
    ]);

    await expect(lireFile()).resolves.toHaveLength(2);
  });

  it('met à jour l’état et les tentatives', async () => {
    const action = await empilerAction('i1', 'STATUT', {
      intervention: intervention({ statut: 'SUR_PLACE' }),
    });

    await mettreAJourAction(action.id, 'ERREUR', 3);

    const file = await lireFile();
    expect(file[0]).toMatchObject({
      id: action.id,
      etat: 'ERREUR',
      tentatives: 3,
    });
  });

  it('conserve les interventions locales', async () => {
    await enregistrerInterventionsLocales([intervention()]);
    await expect(lireInterventionsLocales()).resolves.toEqual([
      intervention(),
    ]);
  });
});

describe('libellés de synchronisation', () => {
  it('affiche un libellé lisible pour un changement de statut', () => {
    const action = {
      id: 'a1',
      interventionId: 'i1',
      typeAction: 'STATUT' as const,
      payload: { intervention: intervention({ statut: 'SUR_PLACE' }) },
      etat: 'EN_ATTENTE' as const,
      horodatage: '2026-12-16T12:00:00.000Z',
      tentatives: 0,
    };

    expect(libelleAction(action)).toBe('Statut : Sur place');
  });

  it('affiche le type Avant ou Après pour une photo', () => {
    const action = {
      id: 'a2',
      interventionId: 'i1',
      typeAction: 'PHOTO' as const,
      payload: { photo: { type: 'AVANT' as const }, clientNom: 'M. Rey' },
      etat: 'EN_ATTENTE' as const,
      horodatage: '2026-12-16T12:00:00.000Z',
      tentatives: 0,
    };

    expect(libelleAction(action)).toBe('Photo avant - M. Rey');
  });

  it('identifie une pièce ou un compte rendu', () => {
    const base = {
      id: 'a3',
      interventionId: 'i1',
      payload: { intervention: intervention() },
      etat: 'EN_ATTENTE' as const,
      horodatage: '2026-12-16T12:00:00.000Z',
      tentatives: 0,
    };

    expect(libelleAction({
      ...base,
      typeAction: 'PIECES',
    })).toContain('Pièces utilisées');
    expect(libelleAction({
      ...base,
      id: 'a4',
      typeAction: 'COMPTE_RENDU',
    })).toContain('Compte rendu');
  });
});

describe('synchronisation hors ligne', () => {
  // Une synchronisation hors ligne ne doit déclencher aucun appel serveur.
  it('ne lance aucun appel serveur hors ligne', async () => {
    await empilerAction('i1', 'STATUT', {
      intervention: intervention({ statut: 'SUR_PLACE' }),
    });
    mockNetInfoFetch.mockResolvedValue({
      isConnected: false,
      isInternetReachable: false,
    });

    await synchroniser();

    expect(mockHttpGet).not.toHaveBeenCalled();
    expect(mockHttpPost).not.toHaveBeenCalled();
    expect(mockHttpPatch).not.toHaveBeenCalled();
  });

  it('crée le reçu puis envoie le PATCH dans l’ordre', async () => {
    const maj = intervention({ statut: 'SUR_PLACE' });
    await empilerAction('i1', 'STATUT', { intervention: maj });

    mockHttpGet.mockImplementation(async (chemin: string) => {
      if (chemin === '/actionsRecues/action-test-1') {
        throw new Error('404');
      }
      if (chemin === '/interventions/i1') {
        return intervention();
      }
      throw new Error(`Route inattendue: ${chemin}`);
    });
    mockHttpPost.mockResolvedValue({ id: 'action-test-1' });
    mockHttpPatch.mockResolvedValue(maj);

    await synchroniser();

    expect(mockHttpPost).toHaveBeenCalledWith('/actionsRecues', {
      id: 'action-test-1',
      interventionId: 'i1',
      recueLe: expect.any(String),
    });
    expect(mockHttpPatch).toHaveBeenCalledWith('/interventions/i1', maj);
    const postOrder = mockHttpPost.mock.invocationCallOrder[0];
    const patchOrder = mockHttpPatch.mock.invocationCallOrder[0];
    expect(postOrder).toBeDefined();
    expect(patchOrder).toBeDefined();
    if (postOrder !== undefined && patchOrder !== undefined) {
      expect(postOrder).toBeLessThan(patchOrder);
    }

    await expect(lireFile()).resolves.toMatchObject([
      expect.objectContaining({
        id: 'action-test-1',
        etat: 'ENVOYE',
      }),
    ]);
  });

  // Même si l'action existe déjà dans actionsRecues, son effet est rejoué.
  // Le PATCH complet reste sûr et ne crée pas de doublon métier.
  it('rejoue le PATCH si le reçu existe déjà', async () => {
    const maj = intervention({ statut: 'SUR_PLACE' });
    await empilerAction('i1', 'STATUT', { intervention: maj });

    mockHttpGet.mockImplementation(async (chemin: string) => {
      if (chemin === '/actionsRecues/action-test-1') {
        return { id: 'action-test-1' };
      }
      if (chemin === '/interventions/i1') {
        return intervention();
      }
      throw new Error(`Route inattendue: ${chemin}`);
    });
    mockHttpPatch.mockResolvedValue(maj);

    await synchroniser();

    expect(mockHttpPost).not.toHaveBeenCalled();
    expect(mockHttpPatch).toHaveBeenCalledWith('/interventions/i1', maj);
  });

  it('reprend une action restée EN_COURS après un arrêt', async () => {
    const maj = intervention({ statut: 'SUR_PLACE' });
    const action = await empilerAction('i1', 'STATUT', { intervention: maj });
    await mettreAJourAction(action.id, 'EN_COURS');
    mockHttpGet.mockImplementation(async (chemin: string) => {
      if (chemin === `/actionsRecues/${action.id}`) return { id: action.id };
      if (chemin === '/interventions/i1') return intervention();
      throw new Error(`Route inattendue: ${chemin}`);
    });
    mockHttpPatch.mockResolvedValue(maj);

    await synchroniser();

    await expect(lireFile()).resolves.toMatchObject([
      expect.objectContaining({ id: action.id, etat: 'ENVOYE', tentatives: 1 }),
    ]);
  });

  it('traite les actions ajoutées pendant une synchronisation sans envoyer deux fois la première', async () => {
    const maj1 = intervention({ statut: 'SUR_PLACE' });
    const maj2 = intervention({ id: 'i2', statut: 'TERMINEE' });
    await empilerAction('i1', 'STATUT', { intervention: maj1 });

    let libererPatch!: () => void;
    let signalerPatchDemarre!: () => void;
    const patchDemarre = new Promise<void>((resolve) => {
      signalerPatchDemarre = resolve;
    });
    const attentePatch = new Promise<void>((resolve) => {
      libererPatch = resolve;
    });
    mockHttpGet.mockImplementation(async (chemin: string) => {
      if (chemin.startsWith('/actionsRecues/')) return { id: 'recu' };
      if (chemin === '/interventions/i1') return intervention();
      if (chemin === '/interventions/i2') return intervention({ id: 'i2' });
      throw new Error(`Route inattendue: ${chemin}`);
    });
    mockHttpPatch.mockImplementationOnce(async () => {
      signalerPatchDemarre();
      await attentePatch;
      return maj1;
    }).mockResolvedValue(maj2);

    const premiereSynchronisation = synchroniser();
    await patchDemarre;
    await empilerAction('i2', 'STATUT', { intervention: maj2 });
    const secondeSynchronisation = synchroniser();
    libererPatch();
    await Promise.all([premiereSynchronisation, secondeSynchronisation]);

    expect(mockHttpPatch).toHaveBeenCalledTimes(2);
    await expect(lireFile()).resolves.toMatchObject([
      expect.objectContaining({ id: 'action-test-1', etat: 'ENVOYE' }),
      expect.objectContaining({ id: 'action-test-2', etat: 'ENVOYE' }),
    ]);
  });

  // Après un échec serveur, la boucle doit conserver l'action en ERREUR
  // et ne pas tenter les actions placées derrière elle.
  it('place une action en ERREUR et arrête les actions suivantes', async () => {
    await empilerAction('i1', 'STATUT', {
      intervention: intervention({ statut: 'SUR_PLACE' }),
    });
    await empilerAction('i2', 'STATUT', {
      intervention: intervention({ id: 'i2', statut: 'TERMINEE' }),
    });

    mockHttpGet.mockRejectedValue(new Error('Serveur indisponible'));
    mockHttpPost.mockRejectedValue(new Error('Serveur indisponible'));

    await synchroniser();

    const file = await lireFile();
    expect(file).toHaveLength(2);
    expect(file[0]).toMatchObject({
      id: 'action-test-1',
      etat: 'ERREUR',
      tentatives: 1,
    });
    expect(file[1]?.etat).toBe('EN_ATTENTE');
  });

  // RG31 : une intervention terminée ne peut être purgée que si toutes ses
  // actions sont envoyées et que le serveur confirme son statut TERMINEE.
  it('purge une clôture uniquement après confirmation serveur', async () => {
    const termine = intervention({
      statut: 'TERMINEE',
      heureCloture: '2026-12-16T12:00:00',
    });
    await enregistrerInterventionsLocales([termine]);
    await ecrire(CLE_FILE_ACTIONS, [
      {
        id: 'action-terminee',
        interventionId: 'i1',
        typeAction: 'STATUT',
        payload: { intervention: termine },
        etat: 'ENVOYE',
        horodatage: '2026-12-16T11:59:00.000Z',
        tentatives: 1,
      },
    ]);

    mockHttpGet.mockResolvedValue(termine);

    await synchroniser();

    await expect(lireInterventionsLocales()).resolves.toEqual([termine]);
    await expect(lireFile()).resolves.toEqual([]);
  });

  it('ne perd pas une action ajoutée pendant la purge de la file', async () => {
    const termine = intervention({
      statut: 'TERMINEE',
      heureCloture: '2026-12-16T12:00:00',
    });
    await enregistrerInterventionsLocales([termine]);
    await ecrire(CLE_FILE_ACTIONS, [
      {
        id: 'action-terminee',
        interventionId: 'i1',
        typeAction: 'STATUT',
        payload: { intervention: termine },
        etat: 'ENVOYE',
        horodatage: '2026-12-16T11:59:00.000Z',
        tentatives: 1,
      },
    ]);

    let terminerLectureServeur!: (value: Intervention) => void;
    let signalerLectureServeur!: () => void;
    const lectureServeurDemarree = new Promise<void>((resolve) => {
      signalerLectureServeur = resolve;
    });
    const lectureServeur = new Promise<Intervention>((resolve) => {
      terminerLectureServeur = resolve;
    });
    mockHttpGet.mockImplementation((chemin: string) => {
      if (chemin === '/interventions/i1') {
        signalerLectureServeur();
        return lectureServeur;
      }
      throw new Error(`Route inattendue: ${chemin}`);
    });

    const synchronisation = synchroniser();
    await lectureServeurDemarree;
    const nouvelleAction = await empilerAction('i2', 'COMPTE_RENDU', {
      contenu: 'À transmettre',
    });
    terminerLectureServeur(termine);
    await synchronisation;

    await expect(lireFile()).resolves.toMatchObject([
      expect.objectContaining({
        id: nouvelleAction.id,
        interventionId: 'i2',
        etat: 'EN_ATTENTE',
      }),
    ]);
  });
});
