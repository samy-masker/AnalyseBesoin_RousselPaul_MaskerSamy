import AsyncStorage from '@react-native-async-storage/async-storage';

const verrous = new Map<string, Promise<void>>();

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
