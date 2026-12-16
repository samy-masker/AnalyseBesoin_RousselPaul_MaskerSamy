// src/offline/stockage.ts
// Gestion du stockage local via AsyncStorage, avec verrou sur la clé pour éviter les conditions de course. 

import AsyncStorage from '@react-native-async-storage/async-storage';

const verrous = new Map<string, Promise<void>>();

// read/write/delete AsyncStorage with a lock on the key, 
// to avoid race conditions when multiple operations are performed in parallel on the same key.

// The lock is implemented using a Map of Promises. 
// Each key has a Promise that resolves when the previous operation on that key is finished. 
// When a new operation is requested, it waits for the previous Promise to resolve before executing.
export async function avecVerrou<T>(
  cle: string,
  operation: () => Promise<T>
): Promise<T> {
  const precedent = verrous.get(cle) ?? Promise.resolve();
  let liberer!: () => void;
  verrous.set(cle, new Promise((resolve) => { liberer = resolve; }));
  await precedent;
  try {
    return await operation();
  } finally {
    liberer();
  }
}

export async function lire<T>(cle: string): Promise<T | null> {
  try {
    const valeur = await AsyncStorage.getItem(cle);
    return valeur ? (JSON.parse(valeur) as T) : null;
  } catch {
    return null;
  }
}

export async function ecrire<T>(cle: string, valeur: T): Promise<void> {
  await AsyncStorage.setItem(cle, JSON.stringify(valeur));
}

export async function supprimer(cle: string): Promise<void> {
  await AsyncStorage.removeItem(cle);
}
