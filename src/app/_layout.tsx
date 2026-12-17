// ============================================================
// MISE EN PAGE RACINE : enveloppe toute l'application.
// ============================================================
//
// EXPO ROUTER : la navigation est décidée par les FICHIERS du dossier src/app.
// Un fichier = un écran. src/app/connexion.tsx s'ouvre à l'adresse "/connexion".
// Un fichier qui s'appelle _layout.tsx décrit comment ses écrans sont organisés.
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar'; // la barre du haut du téléphone (heure, batterie)
import { useEffect } from 'react';
import { demarrerSynchronisationAutomatique } from '../offline/synchronisation';

export default function RootLayout() {
  useEffect(() => {
    demarrerSynchronisationAutomatique();
  }, []);

  return (
    // <> ... </> : un conteneur invisible, car un composant doit renvoyer un seul élément
    <>
      {/* "light" : heure et batterie en blanc, car nos en-têtes sont bleu nuit */}
      <StatusBar style="light" />
      {/* "Stack" = pile d'écrans : on ouvre un écran par-dessus l'autre, avec retour possible.
          On cache l'en-tête automatique : chaque écran dessine le sien (voir design.md). */}
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}
