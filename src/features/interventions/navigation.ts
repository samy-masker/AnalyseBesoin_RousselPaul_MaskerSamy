// ============================================================
// NAVIGATION vers la fiche d'une intervention.
// Les écrans (Accueil, Planning...) appellent : const ouvrirFiche = useOuvrirFiche();
// puis ouvrirFiche('i-004'). L'adresse de la fiche est écrite à un seul endroit : ici.
// ============================================================
import { useRouter } from 'expo-router';
import type { Href } from 'expo-router';

export function useOuvrirFiche() {
  const router = useRouter();
  // On renvoie une fonction. "as Href" dit à TypeScript que ce texte est une adresse d'écran valide
  // (il ne connaît la nouvelle page qu'après un redémarrage d'Expo).
  return (id: string) => router.push(`/intervention/${id}` as Href);
}
