// ============================================================
// APPAREIL PHOTO : demande l'autorisation, ouvre la caméra et renvoie l'adresse de la photo.
// Utilisé par l'écran Photos et par l'écran Client absent (une seule version du code).
// ============================================================
import * as ImagePicker from 'expo-image-picker'; // bibliothèque Expo qui ouvre l'appareil photo

// Résultat : soit une photo (uri), soit une erreur à afficher, soit rien (le technicien a annulé).
export type ResultatCamera = { uri: string | null; erreur: string | null };

export async function prendreUnePhoto(): Promise<ResultatCamera> {
  // 1. Le téléphone demande l'autorisation d'utiliser l'appareil photo (une seule fois).
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    return { uri: null, erreur: "L'accès à l'appareil photo est refusé. Autorisez-le dans les réglages du téléphone." };
  }

  // 2. On ouvre l'appareil photo. quality = 0.6 : photo un peu compressée (moins lourde à synchroniser).
  const resultat = await ImagePicker.launchCameraAsync({ quality: 0.6 });
  if (resultat.canceled) return { uri: null, erreur: null }; // fermé sans photographier

  // 3. L'adresse du fichier photo est dans resultat.assets[0].uri
  const fichier = resultat.assets[0];
  if (!fichier) return { uri: null, erreur: null };
  return { uri: fichier.uri, erreur: null };
}
