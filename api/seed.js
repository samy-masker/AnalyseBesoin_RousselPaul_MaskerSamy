// api/seed.js
// Génère api/db.json avec des dates relatives à aujourd'hui.
// Usage : npm run api:seed
// json-server : npm run api  (lit api/db.json)

const fs = require('fs');
const path = require('path');

// ---------- Helpers dates (format local, pas UTC, pour rester aligné avec le mobile) ----------
const pad = (n) => String(n).padStart(2, '0');

function fmt(d) {
  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
    `T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
  );
}

/**
 * Retourne une date locale au format "YYYY-MM-DDTHH:mm:ss"
 * @param {number} dayOffset - décalage en jours par rapport à aujourd'hui (-1, 0, 1...)
 * @param {number} hours
 * @param {number} minutes
 */
function dateAt(dayOffset, hours, minutes = 0) {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hours, minutes, 0, 0);
  return fmt(d);
}

// ---------- Techniciens (3) ----------
const techniciens = [
  {
    id: 't1',
    nom: 'Rousseau',
    prenom: 'Alain',
    identifiant: 'alain',
    motDePasse: 'alain123', // en clair : OK pour API factice (ENF sécurité côté appli)
    token: 'tok-alain-001',
  },
  {
    id: 't2',
    nom: 'Lambert',
    prenom: 'Théo',
    identifiant: 'theo',
    motDePasse: 'theo123',
    token: 'tok-theo-002',
  },
  {
    id: 't3',
    nom: 'Diallo',
    prenom: 'Aminata',
    identifiant: 'aminata',
    motDePasse: 'aminata123',
    token: 'tok-aminata-003',
  },
];

// ---------- Clients (11, > 10 requis) ----------
const clients = [
  { id: 'c1',  nom: 'Mme Lefèvre',         telephone: '0612345678' },
  { id: 'c2',  nom: 'M. Faure',            telephone: '0623456789' },
  { id: 'c3',  nom: 'Mme Rey',             telephone: '0634567890' },
  { id: 'c4',  nom: 'Syndic Les Tilleuls', telephone: '0145678901' },
  { id: 'c5',  nom: 'M. Moreau',           telephone: '0645678901' },
  { id: 'c6',  nom: 'Mme Dupont',          telephone: '0656789012' },
  { id: 'c7',  nom: 'M. Bernard',          telephone: '0667890123' },
  { id: 'c8',  nom: 'Syndic Bellevue',     telephone: '0147890123' },
  { id: 'c9',  nom: 'Mme Garnier',         telephone: '0678901234' },
  { id: 'c10', nom: 'M. Roux',             telephone: '0689012345' },
  { id: 'c11', nom: 'Mme Petit',           telephone: '0690123456' },
];

// ---------- Pièces (catalogue) ----------
const pieces = [
  { id: 'p1', reference: 'JNT-DN20', libelle: "Joint d'étanchéité DN20",  unite: 'unité' },
  { id: 'p2', reference: 'VAS-18L',  libelle: "Vase d'expansion 18L",      unite: 'unité' },
  { id: 'p3', reference: 'SON-NTC10',libelle: 'Sonde NTC 10kΩ',            unite: 'unité' },
  { id: 'p4', reference: 'FLT-GAZ',  libelle: 'Filtre gaz',                unite: 'unité' },
  { id: 'p5', reference: 'TUB-CU16', libelle: 'Tube cuivre 16 mm',         unite: 'mètre' },
  { id: 'p6', reference: 'RAC-LAT',  libelle: 'Raccord laiton',            unite: 'unité' },
  { id: 'p7', reference: 'CIR-PRIM', libelle: 'Circulateur primaire',      unite: 'unité' },
  { id: 'p8', reference: 'PRS-MANO', libelle: 'Pressostat manomètre',      unite: 'unité' },
];

// ---------- Fabrique d'intervention (valeurs par défaut conformes à la spec) ----------
function intervention(overrides) {
  const base = {
    id: null,
    technicienIds: [],
    clientId: null,
    adresse: { rue: '', complement: '', codePostal: '93100', ville: 'Montreuil' },
    motif: '',
    equipement: '',
    consignesAcces: '',
    dateHeurePrevue: '',
    dureePrevue: 60,
    dateDebut: null,
    dateFin: null,
    statut: 'PLANIFIEE',
    sousStatut: null,
    motifAbsence: null,
    heureDepart: null,
    heureArrivee: null,
    heureCloture: null,
    compteRendu: null,
    piecesUtilisees: [],
    photos: [],
    signature: null,
  };
  return { ...base, ...overrides };
}

// ---------- Interventions (18, > 15 requis) ----------
const interventions = [
  // =====================================================================
  // t1 (Alain) — AUJOURD'HUI
  // =====================================================================
  intervention({
    id: 'i-001',
    technicienIds: ['t1'],
    clientId: 'c1',
    adresse: { rue: '12 rue des Lilas', complement: '2e étage', codePostal: '93100', ville: 'Montreuil' },
    motif: 'Entretien annuel chaudière',
    equipement: 'Chaudière gaz Saunier Duval',
    consignesAcces: 'Digicode 4521B, demander Mme Lefèvre',
    dateHeurePrevue: dateAt(0, 8, 0),
    dureePrevue: 60,
    heureDepart: dateAt(0, 7, 30),
    heureArrivee: dateAt(0, 7, 55),
    heureCloture: dateAt(0, 8, 45),
    statut: 'TERMINEE',
    compteRendu: {
      contenu:
        'Entretien complet réalisé. Nettoyage brûleur, contrôle pression (1,5 bar OK), ' +
        'remplacement joint de porte. Aucune anomalie détectée.',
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
  }),

  intervention({
    id: 'i-002',
    technicienIds: ['t1'],
    clientId: 'c2',
    adresse: { rue: '45 avenue de la République', complement: '', codePostal: '93100', ville: 'Montreuil' },
    motif: 'Chantier remplacement PAC — jour 2 sur 3',
    equipement: 'Pompe à chaleur Daikin',
    consignesAcces: 'Sonner chez le gardien',
    dateHeurePrevue: dateAt(-1, 8, 30), // début prévu du chantier (hier)
    dureePrevue: 480,
    dateDebut: dateAt(-1, 8, 30),
    dateFin: dateAt(1, 17, 0),
    heureDepart: dateAt(0, 8, 50),
    heureArrivee: dateAt(0, 9, 10),
    statut: 'CHANTIER_EN_COURS',
    compteRendu: {
      contenu:
        'Jour 2 : mise en place circuit frigorifique, raccordement hydraulique. ' +
        'Reste à faire : mise en service et essais.',
      dateModification: dateAt(0, 12, 0),
    },
    piecesUtilisees: [{ pieceId: 'p5', quantite: 4 }, { pieceId: 'p6', quantite: 6 }],
    photos: [
      { id: 'ph-003', uri: 'file:///photos/i-002-j2.jpg', type: 'AVANT', horodatage: dateAt(0, 9, 15) },
    ],
  }),

  intervention({
    id: 'i-003',
    technicienIds: ['t1'],
    clientId: 'c3',
    adresse: { rue: '8 rue Gambetta', complement: 'RDC', codePostal: '93100', ville: 'Montreuil' },
    motif: 'Dépannage chaudière — pas de chauffage',
    equipement: 'Chaudière fioul De Dietrich',
    dateHeurePrevue: dateAt(0, 10, 15),
    dureePrevue: 45,
    heureDepart: dateAt(0, 10, 0),
    heureArrivee: dateAt(0, 10, 20),
    statut: 'CLIENT_ABSENT',
    motifAbsence: 'Client injoignable, personne présente après 15 min',
    photos: [
      { id: 'ph-004', uri: 'file:///photos/i-003-porte.jpg', type: 'AVANT', horodatage: dateAt(0, 10, 35) },
    ],
  }),

  intervention({
    id: 'i-004',
    technicienIds: ['t1'],
    clientId: 'c4',
    adresse: { rue: '22 rue Victor Hugo', complement: 'Chaufferie sous-sol', codePostal: '93100', ville: 'Montreuil' },
    motif: 'Entretien collectif chaufferie',
    equipement: 'Chaudière collective gaz',
    consignesAcces: 'Clé auprès du gardien — 06 12 34 56 78',
    dateHeurePrevue: dateAt(0, 11, 30),
    dureePrevue: 180,
    heureDepart: dateAt(0, 11, 15),
    heureArrivee: dateAt(0, 11, 35),
    statut: 'SUR_PLACE',
  }),

  intervention({
    id: 'i-005',
    technicienIds: ['t1'],
    clientId: 'c5',
    adresse: { rue: '3 allée des Peupliers', complement: '3e étage', codePostal: '93100', ville: 'Montreuil' },
    motif: 'Entretien climatisation',
    equipement: 'Split Mitsubishi',
    dateHeurePrevue: dateAt(0, 14, 0),
    dureePrevue: 90,
    statut: 'PLANIFIEE',
  }),

  intervention({
    id: 'i-006',
    technicienIds: ['t1'],
    clientId: 'c6',
    adresse: { rue: '78 rue de Paris', complement: '', codePostal: '93100', ville: 'Montreuil' },
    motif: "Remplacement vase d'expansion",
    equipement: 'Chaudière murale Frisquet',
    dateHeurePrevue: dateAt(0, 16, 0),
    dureePrevue: 75,
    statut: 'PLANIFIEE',
  }),

  // =====================================================================
  // t1 (Alain) — HIER (2 TERMINEE)
  // =====================================================================
  intervention({
    id: 'i-007',
    technicienIds: ['t1'],
    clientId: 'c7',
    adresse: { rue: '15 rue Étienne Marcel', complement: '', codePostal: '93100', ville: 'Montreuil' },
    motif: 'Entretien annuel',
    equipement: 'Chaudière gaz',
    dateHeurePrevue: dateAt(-1, 9, 0),
    dureePrevue: 60,
    heureDepart: dateAt(-1, 8, 45),
    heureArrivee: dateAt(-1, 9, 5),
    heureCloture: dateAt(-1, 10, 0),
    statut: 'TERMINEE',
    compteRendu: { contenu: 'Entretien annuel OK.', dateModification: dateAt(-1, 9, 55) },
  }),

  intervention({
    id: 'i-008',
    technicienIds: ['t1'],
    clientId: 'c9',
    adresse: { rue: '60 rue de Vincennes', complement: '2e étage', codePostal: '93100', ville: 'Montreuil' },
    motif: 'Dépannage fuite',
    equipement: 'Radiateur fonte',
    dateHeurePrevue: dateAt(-1, 14, 0),
    dureePrevue: 120,
    heureDepart: dateAt(-1, 13, 45),
    heureArrivee: dateAt(-1, 14, 5),
    heureCloture: dateAt(-1, 15, 30),
    statut: 'TERMINEE',
    compteRendu: { contenu: 'Fuite colmatée sur raccord, joint remplacé.', dateModification: dateAt(-1, 15, 25) },
    piecesUtilisees: [{ pieceId: 'p1', quantite: 2 }],
  }),

  // =====================================================================
  // t1 (Alain) — DEMAIN (2 PLANIFIEE)
  // =====================================================================
  intervention({
    id: 'i-009',
    technicienIds: ['t1'],
    clientId: 'c10',
    adresse: { rue: '5 rue du Progrès', complement: '', codePostal: '93100', ville: 'Montreuil' },
    motif: 'Mise en service chaudière',
    equipement: 'Chaudière Viessmann',
    dateHeurePrevue: dateAt(1, 9, 0),
    dureePrevue: 150,
    statut: 'PLANIFIEE',
  }),

  intervention({
    id: 'i-010',
    technicienIds: ['t1'],
    clientId: 'c11',
    adresse: { rue: '19 rue des Écoles', complement: '', codePostal: '93100', ville: 'Montreuil' },
    motif: 'Entretien climatisation',
    equipement: 'Climatisation réversible',
    dateHeurePrevue: dateAt(1, 14, 0),
    dureePrevue: 90,
    statut: 'PLANIFIEE',
  }),

  // =====================================================================
  // t2 (Théo) — AUJOURD'HUI
  // =====================================================================
  intervention({
    id: 'i-011',
    technicienIds: ['t2'],
    clientId: 'c11',
    adresse: { rue: '7 rue des Maraîchers', complement: '', codePostal: '93100', ville: 'Montreuil' },
    motif: 'Installation pompe à chaleur air/eau',
    equipement: 'PAC Atlantic',
    dateHeurePrevue: dateAt(0, 9, 0),
    dureePrevue: 360,
    heureDepart: dateAt(0, 8, 30),
    statut: 'EN_ROUTE',
  }),

  intervention({
    id: 'i-012',
    technicienIds: ['t2'],
    clientId: 'c3',
    adresse: { rue: '8 rue Gambetta', complement: 'RDC', codePostal: '93100', ville: 'Montreuil' },
    motif: 'Entretien climatisation',
    equipement: 'Split Daikin',
    dateHeurePrevue: dateAt(0, 13, 30),
    dureePrevue: 90,
    statut: 'PLANIFIEE',
  }),

  intervention({
    id: 'i-013',
    technicienIds: ['t2'],
    clientId: 'c5',
    adresse: { rue: '3 allée des Peupliers', complement: '3e étage', codePostal: '93100', ville: 'Montreuil' },
    motif: 'Dépannage climatisation',
    equipement: 'Split Mitsubishi',
    dateHeurePrevue: dateAt(0, 16, 0),
    dureePrevue: 75,
    statut: 'PLANIFIEE',
  }),

  // t2 — HIER (1 TERMINEE)
  intervention({
    id: 'i-014',
    technicienIds: ['t2'],
    clientId: 'c7',
    adresse: { rue: '15 rue Étienne Marcel', complement: '', codePostal: '93100', ville: 'Montreuil' },
    motif: 'Installation chauffe-eau thermodynamique',
    equipement: 'CET Thermor',
    dateHeurePrevue: dateAt(-1, 10, 0),
    dureePrevue: 420,
    heureDepart: dateAt(-1, 9, 45),
    heureArrivee: dateAt(-1, 10, 5),
    heureCloture: dateAt(-1, 17, 0),
    statut: 'TERMINEE',
    compteRendu: { contenu: 'Installation CET terminée, essais OK.', dateModification: dateAt(-1, 16, 55) },
  }),

  // =====================================================================
  // t3 (Aminata) — AUJOURD'HUI
  // =====================================================================
  intervention({
    id: 'i-015',
    technicienIds: ['t3'],
    clientId: 'c6',
    adresse: { rue: '78 rue de Paris', complement: '', codePostal: '93100', ville: 'Montreuil' },
    motif: 'Entretien chaudière',
    equipement: 'Chaudière Frisquet',
    dateHeurePrevue: dateAt(0, 9, 0),
    dureePrevue: 90,
    heureDepart: dateAt(0, 8, 45),
    heureArrivee: dateAt(0, 9, 10),
    statut: 'INTERROMPUE',
    sousStatut: 'PIECE_MANQUANTE',
    compteRendu: {
      contenu: "Intervention interrompue : vase d'expansion manquant en stock.",
      dateModification: dateAt(0, 9, 30),
    },
  }),

  intervention({
    id: 'i-016',
    technicienIds: ['t3'],
    clientId: 'c9',
    adresse: { rue: '60 rue de Vincennes', complement: '2e étage', codePostal: '93100', ville: 'Montreuil' },
    motif: 'Entretien annuel chaudière',
    equipement: 'Chaudière gaz',
    dateHeurePrevue: dateAt(0, 11, 0),
    dureePrevue: 60,
    statut: 'PLANIFIEE',
  }),

  intervention({
    id: 'i-017',
    technicienIds: ['t3'],
    clientId: 'c10',
    adresse: { rue: '5 rue du Progrès', complement: '', codePostal: '93100', ville: 'Montreuil' },
    motif: 'Réparation fuite',
    equipement: 'Chaudière Viessmann',
    dateHeurePrevue: dateAt(0, 15, 0),
    dureePrevue: 45,
    statut: 'PLANIFIEE',
  }),

  // =====================================================================
  // SHARED t1 + t2 — AUJOURD'HUI (RG03 : plusieurs techniciens possibles)
  // =====================================================================
  intervention({
    id: 'i-018',
    technicienIds: ['t1', 't2'],
    clientId: 'c8',
    adresse: { rue: '100 avenue Walwein', complement: 'Chaufferie', codePostal: '93100', ville: 'Montreuil' },
    motif: 'Entretien chaufferie collective',
    equipement: 'Chaudière gaz collective',
    dateHeurePrevue: dateAt(0, 15, 0),
    dureePrevue: 240,
    statut: 'PLANIFIEE',
  }),
];

// ---------- Écriture de db.json ----------
const db = {
  techniciens,
  clients,
  pieces,
  interventions,
  actionsRecues: [], // vide au départ : sert à l'idempotence (tâche 7)
};

const outPath = path.join(__dirname, 'db.json');
fs.writeFileSync(outPath, JSON.stringify(db, null, 2), 'utf8');

// ---------- Récap console ----------
const statusCounts = interventions.reduce((acc, i) => {
  acc[i.statut] = (acc[i.statut] || 0) + 1;
  return acc;
}, {});

console.log(`✔ ${outPath} généré`);
console.log(`  - ${techniciens.length} techniciens`);
console.log(`  - ${clients.length} clients (min. 10)`);
console.log(`  - ${pieces.length} pièces`);
console.log(`  - ${interventions.length} interventions (min. 15)`);
console.log(`  - Statuts couverts : ${Object.keys(statusCounts).sort().join(', ')}`);
console.log(`  - Détail : ${JSON.stringify(statusCounts)}`);

// Garde-fous de la spec
if (interventions.length < 15) {
  console.error('✘ Il manque des interventions (min. 15).');
  process.exit(1);
}
const statutsAttendus = [
  'PLANIFIEE', 'EN_ROUTE', 'SUR_PLACE', 'TERMINEE',
  'CLIENT_ABSENT', 'INTERROMPUE', 'CHANTIER_EN_COURS',
];
const manquants = statutsAttendus.filter((s) => !statusCounts[s]);
if (manquants.length) {
  console.error(`✘ Statuts non couverts : ${manquants.join(', ')}`);
  process.exit(1);
}
if (clients.length < 10) {
  console.error('✘ Il manque des clients (min. 10).');
  process.exit(1);
}
console.log('✔ Tous les contrôles de la spec passent.');