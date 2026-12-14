// src/services/helperReseau.ts
// Petit client HTTP typé
import { API_URL } from './config';

const TIMEOUT_MS = 5000;

export class ErreurReseau extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
    this.name = 'ErreurReseau';
  }
}

export function messageErreur(
  erreur: unknown,
  messageParDefaut: string
): string {
  return erreur instanceof Error ? erreur.message : messageParDefaut;
}

async function requete<T>(
  methode: 'GET' | 'POST' | 'PATCH' | 'DELETE',
  chemin: string,
  corps?: unknown
): Promise<T> {
  const controlleur = new AbortController();
  const timer = setTimeout(() => controlleur.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(`${API_URL}${chemin}`, {
      method: methode,
      headers: corps ? { 'Content-Type': 'application/json' } : undefined,
      body: corps ? JSON.stringify(corps) : undefined,
      signal: controlleur.signal,
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      throw new ErreurReseau(
        `Erreur ${res.status} sur ${methode} ${chemin}${detail ? ' — ' + detail.slice(0, 200) : ''}`,
        res.status
      );
    }

    // 204 No Content
    if (res.status === 204) return undefined as T;
    return (await res.json()) as T;
  } catch (e) {
    if (e instanceof ErreurReseau) throw e;
    if (e instanceof Error && e.name === 'AbortError') {
      throw new ErreurReseau('Le serveur ne répond pas (délai dépassé).');
    }
    if (e instanceof SyntaxError) {
      throw new ErreurReseau(`Réponse invalide du serveur pour ${methode} ${chemin}.`);
    }
    throw new ErreurReseau('Impossible de joindre le serveur. Vérifiez votre réseau.');
  } finally {
    clearTimeout(timer);
  }
}

export const http = {
  get: <T>(chemin: string) => requete<T>('GET', chemin),
  post: <T>(chemin: string, corps: unknown) => requete<T>('POST', chemin, corps),
  patch: <T>(chemin: string, corps: unknown) => requete<T>('PATCH', chemin, corps),
  delete: (chemin: string) => requete<void>('DELETE', chemin),
};