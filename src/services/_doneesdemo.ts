// src/services/_donneesDemo.ts
// Données en dur pour la tâche 3 (J1). Remplacées par l'API en tâche 4.
// Extraites de api/seed.js
// Supprimer ce fichier en tâche 4.

import { Client, Intervention, Piece, Technicien } from '../types';

const now = new Date();
const pad = (n: number) => String(n).padStart(2, '0');
const dateAt = (dayOffset: number, h: number, m = 0): string => {
  const d = new Date(now);
  d.setDate(d.getDate() + dayOffset);
  d.setHours(h, m, 0, 0);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

export const DEMO_TECHNICIEN: Technicien = {
  id: 't1',
  nom: 'Rousseau',
  prenom: 'Alain',
  identifiant: 'alain',
  token: 'tok-alain-001',
};

export const DEMO_CLIENTS: Client[] = [
  { id: 'c1', nom: 'Mme Lefèvre', telephone: '0612345678' },
  { id: 'c2', nom: 'M. Faure', telephone: '0623456789' },
  { id: 'c3', nom: 'Mme Rey', telephone: '0634567890' },
  { id: 'c4', nom: 'Syndic Les Tilleuls', telephone: '0145678901' },
  { id: 'c5', nom: 'M. Moreau', telephone: '0645678901' },
  { id: 'c6', nom: 'Mme Dupont', telephone: '0656789012' },
];

export const DEMO_PIECES: Piece[] = [
  { id: 'p1', reference: 'JNT-DN20', libelle: "Joint d'étanchéité DN20", unite: 'unité' },
  { id: 'p2', reference: 'VAS-18L', libelle: "Vase d'expansion 18L", unite: 'unité' },
  { id: 'p3', reference: 'SON-NTC10', libelle: 'Sonde NTC 10kΩ', unite: 'unité' },
  { id: 'p4', reference: 'FLT-GAZ', libelle: 'Filtre gaz', unite: 'unité' },
];

const adresseMontreuil = (rue: string, complement = '') => ({
  rue,
  complement,
  codePostal: '93100',
  ville: 'Montreuil',
});

// État mutable en mémoire : les actions de Samy pendant J1 modifient ce tableau,
// exactement comme l'API le fera en tâche 4. Rafraîchir l'appli remet tout à zéro.
export const DEMO_INTERVENTIONS: Intervention[] = [
  // i-001 — TERMINEE avec CR + photos + signature (écran récap)
  {
    id: 'i-001',
    technicienIds: ['t1'],
    clientId: 'c1',
    adresse: adresseMontreuil('12 rue des Lilas', '2e étage'),
    motif: 'Entretien annuel chaudière',
    equipement: 'Chaudière gaz Saunier Duval',
    consignesAcces: 'Digicode 4521B, demander Mme Lefèvre',
    dateHeurePrevue: dateAt(0, 8, 0),
    dureePrevue: 45,
    heureDepart: dateAt(0, 7, 30),
    heureArrivee: dateAt(0, 7, 55),
    heureCloture: dateAt(0, 8, 45),
    statut: 'TERMINEE',
    compteRendu: {
      contenu: 'Entretien complet réalisé. Nettoyage brûleur, pression 1,5 bar OK.',
      dateModification: dateAt(0, 8, 40),
    },
    piecesUtilisees: [{ pieceId: 'p1', quantite: 1 }, { pieceId: 'p4', quantite: 1 }],
    photos: [
      { id: 'ph-001', uri: 'file:///photos/i-001-avant.jpg', type: 'AVANT', horodatage: dateAt(0, 8, 5) },
      { id: 'ph-002', uri: 'file:///photos/i-001-apres.jpg', type: 'APRES', horodatage: dateAt(0, 8, 40) },
    ],
    signature: {
      imageBase64: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==',
      nomSignataire: 'Mme Lefèvre',
      horodatage: dateAt(0, 8, 44),
    },
  },

  // i-002 — CHANTIER_EN_COURS (multi-jours, écran "jour 2 sur 3")
  {
    id: 'i-002',
    technicienIds: ['t1'],
    clientId: 'c2',
    adresse: adresseMontreuil('45 avenue de la République'),
    motif: 'Chantier remplacement PAC — jour 2 sur 3',
    equipement: 'Pompe à chaleur Daikin',
    consignesAcces: 'Sonner chez le gardien',
    dateHeurePrevue: dateAt(-1, 8, 30),
    dureePrevue: 480,
    dateDebut: dateAt(-1, 8, 30),
    dateFin: dateAt(1, 17, 0),
    heureDepart: dateAt(0, 8, 50),
    heureArrivee: dateAt(0, 9, 10),
    statut: 'CHANTIER_EN_COURS',
    compteRendu: {
      contenu: 'Jour 2 : circuit frigorifique posé. Reste mise en service.',
      dateModification: dateAt(0, 12, 0),
    },
    piecesUtilisees: [{ pieceId: 'p2', quantite: 1 }],
    photos: [],
  },

  // i-003 — CLIENT_ABSENT avec motif
  {
    id: 'i-003',
    technicienIds: ['t1'],
    clientId: 'c3',
    adresse: adresseMontreuil('8 rue Gambetta', 'RDC'),
    motif: 'Dépannage chaudière — pas de chauffage',
    equipement: 'Chaudière fioul De Dietrich',
    dateHeurePrevue: dateAt(0, 10, 15),
    dureePrevue: 60,
    heureDepart: dateAt(0, 10, 0),
    heureArrivee: dateAt(0, 10, 20),
    statut: 'CLIENT_ABSENT',
    motifAbsence: 'Client injoignable, personne présente après 15 min',
    piecesUtilisees: [],
    photos: [],
  },

  // i-004 — SUR_PLACE (écran compte rendu actif)
  {
    id: 'i-004',
    technicienIds: ['t1'],
    clientId: 'c4',
    adresse: adresseMontreuil('22 rue Victor Hugo', 'Chaufferie sous-sol'),
    motif: 'Entretien collectif chaufferie',
    equipement: 'Chaudière collective gaz',
    consignesAcces: 'Clé auprès du gardien',
    dateHeurePrevue: dateAt(0, 11, 30),
    dureePrevue: 180,
    heureDepart: dateAt(0, 11, 15),
    heureArrivee: dateAt(0, 11, 35),
    statut: 'SUR_PLACE',
    piecesUtilisees: [],
    photos: [],
  },

  // i-005 — PLANIFIEE (écran "démarrer" disponible)
  {
    id: 'i-005',
    technicienIds: ['t1'],
    clientId: 'c5',
    adresse: adresseMontreuil('3 allée des Peupliers', '3e étage'),
    motif: 'Entretien climatisation',
    equipement: 'Split Mitsubishi',
    dateHeurePrevue: dateAt(0, 14, 0),
    dureePrevue: 75,
    statut: 'PLANIFIEE',
    piecesUtilisees: [],
    photos: [],
  },

  // i-006 — PLANIFIEE en fin de journée
  {
    id: 'i-006',
    technicienIds: ['t1'],
    clientId: 'c6',
    adresse: adresseMontreuil('78 rue de Paris'),
    motif: "Remplacement vase d'expansion",
    equipement: 'Chaudière murale Frisquet',
    dateHeurePrevue: dateAt(0, 16, 0),
    dureePrevue: 120,
    statut: 'PLANIFIEE',
    piecesUtilisees: [],
    photos: [],
  },
];