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
- [ ] Étape 2 - Maquette
- [ ] Étape 3 - Diagrammes UML
- [ ] Étape 4 - Développement React Native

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
└── docs/
    ├── 01-questions-entretien.md
    ├── 02-compte-rendu.md
    ├── 03-personas.md
    ├── 04-user-stories.md
    ├── 05-regles-de-gestion.md
    └── 06-exigences-non-fonctionnelles.md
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

Pour les étapes 1 et 2 (analyse, maquette), il n'y a rien à exécuter : les livrables sont des documents Markdown
à lire dans le dossier `docs/`.

Les instructions de lancement de l'application (Expo, json-server) seront ajoutées à l'étape 4.

## Conventions de travail

- Commits réguliers, un commit par livrable ou par modification cohérente.
- Messages à l'impératif avec un préfixe : `docs:`, `feat:`, `fix:`, `chore:`.
  Exemple : `docs: ajoute la liste des questions pour l'entretien client`
- Toujours faire `git pull` avant `git push` (travail en binôme).
- `main` est protégée : une branche par livrable (`docs/...`), puis une pull request relue
  et approuvée par l'autre membre de l'équipe avant la fusion.
