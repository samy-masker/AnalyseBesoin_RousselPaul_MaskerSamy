// ============================================================
// PAGE DE DÉPART (adresse "/") : l'appli démarre ici et envoie tout de suite
// vers la connexion. Rien n'est affiché.
// ============================================================
import { Redirect } from 'expo-router';

export default function Index() {
  return <Redirect href="/connexion" />;
}
