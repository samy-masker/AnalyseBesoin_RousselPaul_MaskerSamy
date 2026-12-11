// src/services/config.ts
// Configuration de l'accès à l'API factice (json-server).
// Surchargeable via EXPO_PUBLIC_API_URL dans .env (non versionné).

export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

// Rappels terrain :
// - Émulateur Android : http://10.0.2.2:3000
// - Vrai téléphone (Expo Go) : http://<IP_LOCALE_DU_PC>:3000
// Voir README, section "Lancement".