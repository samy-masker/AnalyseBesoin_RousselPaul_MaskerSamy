# Thermia Terrain - Analyse du besoin

Projet de formation **CDA** (Concepteur Développeur d'Applications), réalisé en binôme.
Application mobile React Native destinée aux techniciens de Thermia Services (entreprise fictive).

## Équipe

- ROUSSEL Paul
- MASKER Samy

Formateur : MohaBelka (GitHub)

## Contexte

Thermia Services installe et entretient des chaudières, pompes à chaleur et climatisations.
Aujourd'hui, tout passe par le papier et le téléphone. L'objectif est de concevoir puis de coder
une application mobile permettant aux techniciens de gérer leurs interventions sur le terrain,
y compris sans réseau.

## État d'avancement

- [ ] Étape 1 - Analyse du besoin (ce dépôt)
- [ ] Étape 2 - Maquette
- [ ] Étape 3 - Diagrammes UML
- [ ] Étape 4 - Développement React Native

## Contenu du dépôt

```
.
├── README.md
└── docs/                  (ajouté au fil de l'analyse)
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

Pour l'étape 1 (analyse), il n'y a rien à exécuter : les livrables sont des documents Markdown
à lire dans le dossier `docs/`.

Les instructions de lancement de l'application (Expo, json-server) seront ajoutées à l'étape 4.

## Conventions de travail

- Commits réguliers, un commit par livrable ou par modification cohérente.
- Messages à l'impératif avec un préfixe : `docs:`, `feat:`, `fix:`, `chore:`.
  Exemple : `docs: ajoute la liste des questions pour l'entretien client`
- Toujours faire `git pull` avant `git push` (travail en binôme).
