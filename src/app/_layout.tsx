// MISE EN PAGE RACINE : enveloppe toute l'application.
// "Stack" = pile d'écrans (on ouvre un écran par-dessus l'autre, avec retour possible).
// On cache l'en-tête automatique : chaque écran dessine le sien (voir design.md).
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      {/* "light" : heure et batterie en blanc, car nos en-têtes sont bleu nuit */}
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}
