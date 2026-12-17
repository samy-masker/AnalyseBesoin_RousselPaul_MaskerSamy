import { useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';

import { ActionEnAttente } from '../types';
import { lireFile } from './fileActions';
import { relancerSynchro } from './synchronisation';

export type EtatReseau = 'EN_LIGNE' | 'HORS_LIGNE';

export function useEtatReseau(): EtatReseau {
  const [etat, setEtat] = useState<EtatReseau>('EN_LIGNE');

  useEffect(() => {
    NetInfo.fetch().then((reseau) => {
      setEtat(
        reseau.isConnected && reseau.isInternetReachable !== false
          ? 'EN_LIGNE'
          : 'HORS_LIGNE'
      );
    });

    return NetInfo.addEventListener((reseau) => {
      setEtat(
        reseau.isConnected && reseau.isInternetReachable !== false
          ? 'EN_LIGNE'
          : 'HORS_LIGNE'
      );
    });
  }, []);

  return etat;
}

export function useFileSynchro(): {
  actions: ActionEnAttente[];
  enAttente: number;
  enCours: boolean;
  erreurs: number;
} {
  const [actions, setActions] = useState<ActionEnAttente[]>([]);
  const [enCours, setEnCours] = useState(false);

  useEffect(() => {
    let actif = true;

    async function charger() {
      const file = await lireFile();
      if (!actif) return;

      setActions(file);
      setEnCours(file.some((action) => action.etat === 'EN_COURS'));
    }

    void charger();
    const intervalle = setInterval(() => {
      void charger();
    }, 500);

    return () => {
      actif = false;
      clearInterval(intervalle);
    };
  }, []);

  return {
    actions,
    enAttente: actions.filter((action) => action.etat === 'EN_ATTENTE').length,
    enCours,
    erreurs: actions.filter((action) => action.etat === 'ERREUR').length,
  };
}

export { relancerSynchro };

export function libelleAction(action: ActionEnAttente): string {
  const payload = action.payload as
    | {
        intervention?: {
          motif?: string;
          statut?: string;
        };
        clientNom?: string;
        contenu?: string;
        piecesUtilisees?: unknown[];
        photo?: {
          type?: 'AVANT' | 'APRES';
        };
        signature?: unknown;
      }
    | undefined;

  const intervention = payload?.intervention;
  const contexte = payload?.clientNom
    ? ` - ${payload.clientNom}`
    : intervention?.motif
      ? ` - ${intervention.motif}`
      : ` - intervention ${action.interventionId}`;

  switch (action.typeAction) {
    case 'STATUT':
      if (intervention?.statut === 'SUR_PLACE') return 'Statut : Sur place';
      if (intervention?.statut === 'EN_ROUTE') return 'Statut : En route';
      if (intervention?.statut === 'CHANTIER_EN_COURS') {
        return 'Statut : Chantier en cours';
      }
      if (intervention?.statut === 'TERMINEE') return 'Statut : Terminée';
      if (intervention?.statut === 'CLIENT_ABSENT') {
        return 'Statut : Client absent';
      }
      if (intervention?.statut === 'INTERROMPUE') return 'Statut : Interrompue';
      return `Statut${contexte}`;
    case 'COMPTE_RENDU':
      return `Compte rendu${contexte}`;
    case 'PIECES':
      return `Pièces utilisées${contexte}`;
    case 'PHOTO':
      if (payload?.photo?.type === 'AVANT') return `Photo avant${contexte}`;
      if (payload?.photo?.type === 'APRES') return `Photo après${contexte}`;
      return `Photo${contexte}`;
    case 'SIGNATURE':
      return `Signature${contexte}`;
  }
}
