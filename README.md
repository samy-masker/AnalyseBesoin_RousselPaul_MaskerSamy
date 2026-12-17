# Thermia Terrain - Analyse du besoin

Projet de formation **CDA** (Concepteur Développeur d'Applications), réalisé en binôme.
Application mobile React Native destinée aux techniciens de Thermia Services (entreprise fictive).

## Équipe

- ROUSSEL Paul
- MASKER Samy

Formateur : Mohammed

## Contexte

Thermia Services installe et entretient des chaudières, pompes à chaleur et climatisations.
Aujourd'hui, tout passe par le papier et le téléphone. L'objectif est de concevoir puis de coder
une application mobile permettant aux techniciens de gérer leurs interventions sur le terrain,
y compris sans réseau.

## État d'avancement

- [x] Étape 1 - Analyse du besoin (ce dépôt)
- [x] Étape 2 - Maquette
- [x] Étape 3 - Diagrammes UML
- [ ] Étape 4 - Développement React Native (en cours : paliers 1 à 3 faits, palier 4 hors ligne en cours)

## Livrables de l'étape 1

| Fichier | Contenu |
|---|---|
| `docs/01-questions-entretien.md` | Compréhension du besoin et questions pour l'entretien client |
| `docs/02-compte-rendu.md` | Réponses obtenues à l'entretien du 10/12/2026 |
| `docs/03-personas.md` | Deux personas : Alain (56 ans) et Théo (24 ans) |
| `docs/04-user-stories.md` | 21 user stories priorisées (MoSCoW) avec critères Given / When / Then |
| `docs/05-regles-de-gestion.md` | Statuts, transitions et règles de gestion numérotées |
| `docs/06-exigences-non-fonctionnelles.md` | Hors ligne, ergonomie, sécurité, RGPD, compatibilité |

## Livrables de l'étape 2

| Fichier | Contenu |
|---|---|
| `docs/07-maquette.md` | Présentation des 20 écrans de la maquette et lien vers le fichier Figma |
| `docs/maquette/` | Les 20 écrans exportés en PNG (390 x 844, export 2x) |
| `docs/design.md` | Direction visuelle, palette, typographie, composants |
| Prototype Figma | [Parcours principal cliquable](https://www.figma.com/proto/01FghCN2HenhHMholWrm7w/Thermia-Terrain---Maquette-1-?page-id=0%3A1&starting-point-node-id=29%3A487&scaling=min-zoom&content-scaling=fixed) |

## Décisions clés

- Application destinée aux **techniciens uniquement** ; la partie planificateurs est simulée.
- Fonctionnement **hors ligne** avec synchronisation automatique au retour du réseau.
- API REST fournie par **json-server** (base `db.json`), sans backend maison pour l'instant.
- Première version : pas de SMS au client, pas de PDF, signature facultative.

## Contenu du dépôt

```
.
├── README.md
├── docs/               analyse, maquette, UML, guides (voir les tableaux ci-dessus)
├── api/seed.js         génère la base de test api/db.json (ignorée par Git)
├── .env.example        modèle du fichier .env (adresse de l'API)
└── src/
    ├── app/            les écrans (Expo Router : un fichier = un écran)
    ├── components/     composants réutilisables (boutons, en-tête, frise de statut)
    ├── features/       logique propre à chaque écran (accueil, interventions, session)
    ├── services/       contrat de Paul : API, règles de gestion, authentification
    ├── theme/          couleurs, textes, espaces
    └── types/          modèle de données
```

## Initialisation du projet

### Prérequis

- Ubuntu (VM de formation)
- Git
- curl (`sudo apt install curl`)
- Node.js (LTS) installé via NVM, nécessaire à partir de l'étape 4

### Installation

1. Cloner le dépôt :

```bash
git clone https://github.com/samy-masker/AnalyseBesoin_RousselPaul_MaskerSamy.git
cd AnalyseBesoin_RousselPaul_MaskerSamy
```

2. Configurer Git (une seule fois par machine) :

```bash
git config --global user.name "Prénom Nom"
git config --global user.email "votre-email@exemple.com"
```

3. (Étape 4 uniquement) Installer NVM puis Node.js LTS :

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
source ~/.bashrc
nvm install --lts
node --version
npm --version
```

## Lancement

Pour les étapes 1 à 3 (analyse, maquette, UML), il n'y a rien à exécuter : les livrables sont des documents Markdown
à lire dans le dossier `docs/`.

### Lancer l'application (étape 4)

Prérequis : Node.js (voir ci-dessus), l'application **Expo Go** sur le téléphone, et le téléphone sur le même réseau
que l'ordinateur (Wi-Fi ou partage de connexion).

1. Installer les dépendances (une fois, puis après chaque `git pull` qui change `package.json`) :

```bash
npm install
```

2. Générer la base de test. Les dates sont calculées à partir d'aujourd'hui : à refaire chaque jour pour retrouver
des interventions du jour, et pour remettre les données à zéro.

```bash
npm run api:seed
```

3. Lancer l'API factice json-server (terminal 1, à laisser ouvert) :

```bash
npm run api
```

4. Indiquer à l'application où se trouve l'API. Créer le fichier `.env` à la racine (ignoré par Git, modèle dans
`.env.example`) avec l'adresse IP de l'ordinateur :

```bash
hostname -I
echo "EXPO_PUBLIC_API_URL=http://<ADRESSE_IP>:3000" > .env
```

`localhost` ne fonctionne que sur l'ordinateur lui-même. Sur un vrai téléphone, il faut l'IP de l'ordinateur : elle
change quand on change de réseau, il faut alors refaire cette étape. Émulateur Android : `http://10.0.2.2:3000`.

5. Lancer l'application (terminal 2) puis scanner le QR code avec Expo Go. L'option `-c` vide le cache pour relire le `.env` :

```bash
npx expo start -c
```

### Comptes de test

| Identifiant | Mot de passe |
|---|---|
| `alain` | `alain123` |
| `theo` | `theo123` |
| `aminata` | `aminata123` |

### Écarts avec la conception

Écarts entre la maquette et l'application, avec leur justification.

- **Planning** : pas de vue Semaine (maquette 12). Le service ne renvoie que les interventions du jour.
- **Police** : police du système (SF Pro, Roboto) au lieu d'Inter, pour ne pas ajouter de dépendance.
- **Compte rendu** : trois champs (diagnostic, relevés, travaux) présentés comme une liste dans la fiche. Ils sont
  enregistrés dans le champ unique `contenu` du modèle, sous forme de texte JSON.
- **Pièces** : le bouton "moins" retire la pièce puis la rajoute avec la quantité diminuée, car le service ajoute
  toujours des quantités. Les pièces sont facultatives : le bouton principal de la fiche enchaîne compte rendu,
  photos, récapitulatif.
- **Photos** : le type Avant ou Après se choisit à chaque photo. La règle impose 2 photos minimum, sans exiger une
  avant et une après. Pas de suppression de photo.
- **Signature** : accessible depuis le récapitulatif, grisée tant que le compte rendu est incomplet.
- **Profil** : "Technicien chauffagiste" est un texte fixe, la fonction n'existe pas dans le modèle de données.
- **Valeurs provisoires** : le nombre d'actions et l'indicateur "Hors ligne" affichés dans l'en-tête
  et le profil utilisent encore des données de test.

### Stockage hors ligne

- `src/offline/stockage.ts` fournit une couche JSON au-dessus d'AsyncStorage.
- `src/offline/fileActions.ts` conserve les interventions téléchargées sous la clé `interventions`
  et les actions locales sous la clé `file`.
- Chaque modification conserve d'abord son résultat dans la base locale, puis empile une
  `ActionEnAttente` avec un identifiant unique. Une coupure réseau ne fait donc pas échouer
  l'action côté écran.
- `src/offline/synchronisation.ts` envoie les actions au retour du réseau, dans l'ordre
  chronologique. Il vérifie l'idempotence avec `actionsRecues` avant chaque `PATCH`.
- Les actions en erreur restent dans la file et arrêtent la synchronisation. Les actions
  d'une intervention terminée ne sont purgées de la file que si elles sont toutes envoyées
  et que le serveur confirme son statut `TERMINEE`. L'intervention complète reste dans le
  cache pour rester consultable hors ligne.

### API pour l'écran de synchronisation

`src/offline/index.ts` exporte les fonctions destinées aux écrans :

- `useEtatReseau()` : retourne `EN_LIGNE` ou `HORS_LIGNE`.
- `useFileSynchro()` : expose les actions, le nombre en attente, l'activité et les erreurs.
- `relancerSynchro()` : relance manuellement l'envoi de la file.
- `libelleAction(action)` : produit un libellé lisible pour une action.

Exemple : `import { useEtatReseau, useFileSynchro, relancerSynchro, libelleAction } from '../offline';`
L'écran `src/app/(onglets)/synchro.tsx` affiche l'état du réseau, la file d'actions et
permet de relancer manuellement la synchronisation.

### Workflow Git

Branches, pull requests, "Squash and merge" : voir `docs/09-workflow-git.md`.

## Conventions de travail

- Commits réguliers, un commit par livrable ou par modification cohérente.
- Messages à l'impératif avec un préfixe : `docs:`, `feat:`, `fix:`, `chore:`.
  Exemple : `docs: ajoute la liste des questions pour l'entretien client`
- Toujours faire `git pull` avant `git push` (travail en binôme).
- `main` est protégée : une branche par livrable (`docs/...`), puis une pull request relue
  et approuvée par l'autre membre de l'équipe avant la fusion.
