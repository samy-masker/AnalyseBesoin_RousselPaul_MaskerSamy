# 08 - Guide pour lire le code

Mini-glossaire des notions utilisées dans l'application, pour pouvoir expliquer le code à l'oral.
Chaque fichier de code contient aussi des commentaires qui expliquent ces notions là où elles apparaissent.

## Les outils
- **React Native** : permet d'écrire une application mobile (Android et iPhone) avec du JavaScript.
- **Expo** : outils qui simplifient React Native (lancement, bibliothèques, test sur téléphone avec l'appli Expo Go).
- **Expo Router** : navigation décidée par les fichiers du dossier `src/app` (un fichier = un écran).
- **TypeScript** : JavaScript avec des types. Il signale des erreurs avant le lancement (un statut qui n'existe pas, une prop oubliée).

## Les notions de React
- **Composant** : une fonction qui renvoie ce qu'il faut afficher. On l'écrit une fois et on la réutilise (ex. `BoutonPrincipal`).
- **JSX** : la syntaxe qui ressemble à du HTML dans un composant (`<Text>Bonjour</Text>`).
- **Props** : les réglages donnés à un composant (`<BoutonPrincipal texte="Je pars" />`). `texte` est une prop.
- **État (`useState`)** : une valeur mémorisée qui peut changer (ce qu'on tape dans un champ). Quand elle change, l'écran se redessine.
- **Hook** : une fonction dont le nom commence par `use` (`useState`, `useRouter`). Elle donne un pouvoir en plus à un composant.
- **`.map()`** : parcourt une liste et crée un élément pour chaque entrée (la barre d'onglets, la liste des interventions).
- **`condition && <Element />`** : n'affiche l'élément que si la condition est vraie (le message d'erreur).

## Notre organisation
- `src/theme` : couleurs, tailles de texte, espaces et statuts. Aucune couleur n'est écrite dans les écrans.
- `src/components` : briques réutilisables (boutons, badge de statut, ligne d'intervention).
- `src/app` : les écrans (un fichier par écran).
- `src/services` et `src/offline` : accès aux données et mode hors ligne (partie de Paul).
- `api` : la fausse API json-server.
- Règle : **aucune logique métier dans les écrans** (statuts, règles de gestion). Les écrans affichent et appellent les fonctions de `src/services`.
