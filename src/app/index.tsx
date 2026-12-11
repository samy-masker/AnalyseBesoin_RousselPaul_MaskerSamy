// PAGE D'ACCUEIL TECHNIQUE : l'appli démarre ici et envoie tout de suite vers la connexion.
import { Redirect } from 'expo-router';

export default function Index() {
  return <Redirect href="/connexion" />;
}
