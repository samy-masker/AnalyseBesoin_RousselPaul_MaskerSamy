// ============================================================
// HOOK "useInterventionsDuJour" : va chercher les interventions du technicien connecté
// (en appelant le service de Paul) et dit où en est le chargement.
// Un "hook" est une fonction qui commence par "use" : elle donne à un écran
// de la mémoire (useState) et des actions automatiques (useEffect...).
// Les écrans Accueil et Planning s'en servent : ils n'appellent jamais le service eux-mêmes.
// ============================================================
import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { getClient, getInterventionsDuJour } from '../../services/intervention';
import { getTechnicienId } from '../session/session';
import type { Client, Intervention } from '../../types';

// Les 3 états possibles du chargement (maquettes 19, 20 et l'écran normal).
export type EtatChargement = 'chargement' | 'erreur' | 'pret';

export function useInterventionsDuJour() {
  // useState : la mémoire de l'écran. Quand on la change, l'écran se redessine.
  const [interventions, setInterventions] = useState<Intervention[]>([]);
  // Record<texte, Client> : un "dictionnaire" pour retrouver un client par son id, ex. clients['c1']
  const [clients, setClients] = useState<Record<string, Client>>({});
  const [etat, setEtat] = useState<EtatChargement>('chargement');

  // useCallback : garde la même fonction entre deux affichages (évite de la recréer pour rien).
  const recharger = useCallback(async () => {
    // Si on a déjà des données, on ne remet pas l'écran de chargement (pas de clignotement).
    setEtat((avant) => (avant === 'pret' ? 'pret' : 'chargement'));
    try {
      // "await" = on attend la réponse du service avant de continuer.
      const liste = await getInterventionsDuJour(getTechnicienId());

      // Un client peut avoir plusieurs interventions : on ne le demande qu'une fois.
      // new Set(...) supprime les doublons ; Array.from(...) le remet en liste.
      const idsClients = Array.from(new Set(liste.map((i) => i.clientId)));
      const trouves = await Promise.all(idsClients.map((id) => getClient(id))); // tous en même temps

      const parId: Record<string, Client> = {};
      trouves.forEach((client) => {
        if (client) parId[client.id] = client; // "if (client)" : on ignore les clients introuvables (null)
      });

      setInterventions(liste);
      setClients(parId);
      setEtat('pret');
    } catch {
      // Si le service a planté (ex. pas de réseau), on affiche l'écran d'erreur.
      setEtat('erreur');
    }
  }, []);

  // useFocusEffect : rechargé à CHAQUE fois que l'écran redevient visible
  // (ex. retour de la fiche après avoir changé un statut).
  useFocusEffect(
    useCallback(() => {
      recharger();
    }, [recharger])
  );

  return { interventions, clients, etat, recharger };
}
