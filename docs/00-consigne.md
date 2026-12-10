# CDA — Application mobile Thermia Terrain

# Cas pratique CDA — Application mobile Thermia Terrain

Vous êtes l’équipe de développement chargée de concevoir puis de coder **Thermia Terrain**, l’application mobile React Native des techniciens de Thermia Services. Vous partez d’un besoin flou : à vous de l’analyser, de le maquetter, de le modéliser en UML, puis de le coder.

## Le contexte

Thermia Services (entreprise fictive) est une PME de Seine-Saint-Denis qui installe et entretient des chaudières, pompes à chaleur et climatisations. Elle emploie 28 techniciens, 3 planificateurs et réalise environ 9 000 interventions par an chez des particuliers et des syndics.

Aujourd’hui, tout passe par le papier et le téléphone :

- le planning de la journée est envoyé chaque soir par SMS ;
- le technicien remplit un bon d’intervention papier en trois exemplaires, signé par le client ;
- les bons sont déposés au bureau le vendredi, puis ressaisis à la main par l’assistante ;
- les photos de chantier restent sur les téléphones personnels.

Conséquences : factures envoyées avec 10 à 15 jours de retard, bons perdus ou illisibles, clients mécontents de ne pas savoir quand le technicien arrive, et aucune trace fiable en cas de litige.

## La demande du client

Voici le message envoyé par Karim Benali, directeur des opérations de Thermia Services. Il est volontairement incomplet : relevez ce qui manque et préparez vos questions pour l’entretien client (le formateur joue le rôle de Karim).

> **Objet : Projet appli pour nos techniciens**
> 
> 
> Bonjour,
> 
> On veut arrêter le papier. Il nous faut une appli sur téléphone pour que les techniciens voient leurs interventions du jour, avec l’adresse et ce qu’il faut faire. Sur place, ils doivent pouvoir dire qu’ils sont arrivés, noter ce qu’ils ont fait, les pièces utilisées, prendre des photos et faire signer le client sur l’écran.
> 
> Attention, dans certaines caves et chaufferies il n’y a pas de réseau, donc il faut que ça marche quand même.
> 
> Les planificateurs doivent voir en temps réel où en est chaque intervention. Ce serait bien aussi que le client reçoive un message quand le technicien est en route.
> 
> Nos techniciens ne sont pas tous à l’aise avec le numérique, il faut que ce soit très simple, utilisable avec des gants si possible. Ils ont des Android et quelques iPhone.
> 
> On aimerait une première version pour le printemps.
> 
> Karim
> 

Quelques zones floues à creuser, parmi d’autres : qui crée les interventions ? Que se passe-t-il si le client est absent ? Une intervention peut-elle durer plusieurs jours ? Le bon d’intervention doit-il être envoyé au client en PDF ? Quelles données personnelles sont stockées et combien de temps ?

## Acteurs et périmètre

Vous livrez uniquement l’application mobile du technicien. Le back-office des planificateurs n’est pas à développer : il sera simulé par une API factice (json-server ou équivalent).

| Acteur | Rôle | Utilise l’appli mobile ? |
| --- | --- | --- |
| Technicien | Réalise les interventions sur le terrain | Oui, utilisateur principal |
| Planificateur | Crée et affecte les interventions, suit leur avancement | Non, via le back-office (simulé) |
| Client | Reçoit le technicien, signe le bon | Non, signe sur le téléphone du technicien |
| Système de notification | Prévient le client par SMS | Non, système externe |

**Dans le périmètre (MVP) :**

- connexion du technicien ;
- liste des interventions du jour et fiche détaillée ;
- changement de statut (en route, sur place, terminée, client absent) ;
- saisie du compte rendu et des pièces utilisées ;
- prise de photos et signature du client ;
- fonctionnement hors ligne avec synchronisation au retour du réseau.

**Hors périmètre :** facturation, gestion des stocks, back-office web, paiement en ligne, envoi réel des SMS (on se contente de simuler l’appel).

## Étape 1 — Analyse du besoin

Objectif : transformer le message de Karim en un besoin clair, validé par le client, avant de dessiner le moindre écran.

1. **Liste de questions** pour l’entretien client (minimum 10), classées par thème : métier, utilisateurs, contraintes techniques, données et RGPD.
2. **Compte rendu d’entretien** : les réponses obtenues et les décisions prises.
3. **Deux personas** de techniciens : un technicien expérimenté peu à l’aise avec le numérique, et un jeune technicien.
4. **Backlog de user stories** au format « En tant que…, je veux…, afin de… », chacune avec :
    - au moins deux critères d’acceptation (format Given / When / Then accepté) ;
    - une priorité MoSCoW (Must, Should, Could, Won’t).
5. **Règles de gestion** numérotées (RG01, RG02…). Exemple : « RG01 — Une intervention terminée ne peut plus être modifiée par le technicien. »
6. **Exigences non fonctionnelles** : hors ligne, accessibilité (utilisation avec des gants, contrastes, taille des zones tactiles), sécurité, RGPD, compatibilité Android et iOS.

Attendu minimum : 12 user stories, dont au moins 6 en « Must ».

## Étape 2 — Maquette

Objectif : rendre le besoin visible et le faire valider par le client avant toute modélisation. On passe du papier au prototype cliquable.

1. **Arborescence et parcours** : la carte des écrans et le parcours principal « je démarre ma journée → je termine ma dernière intervention ».
2. **Wireframes basse fidélité** (papier ou Figma en niveaux de gris) de tous les écrans du MVP.
3. **Maquette haute fidélité sur Figma**, au format mobile (390 × 844), avec :
    - une mini charte : couleurs, typographie, boutons, icônes de statut ;
    - les états importants : liste vide, hors ligne, synchronisation en cours, erreur ;
    - des zones tactiles d’au moins 48 × 48 px, pensées pour une utilisation avec des gants.
4. **Prototype navigable** sur Figma pour le parcours principal.

Écrans minimum attendus : connexion, liste des interventions du jour, fiche intervention, compte rendu et pièces, photos, signature client, récapitulatif avant clôture, file de synchronisation.

La maquette est présentée au client en revue de 10 minutes. Les retours obtenus doivent être intégrés avant de passer à l’UML.

## Étape 3 — Diagrammes UML

Objectif : formaliser ce que la maquette montre, pour que n’importe quel développeur puisse coder l’application sans vous demander d’explications. Chaque diagramme doit être cohérent avec la maquette et les user stories.

| Diagramme | Ce qu’il doit montrer | Attendu minimum |
| --- | --- | --- |
| Cas d’utilisation | Les acteurs et ce qu’ils font avec le système | Tous les acteurs, relations include / extend justifiées |
| Fiche descriptive de cas | Le déroulé détaillé d’un cas | 2 fiches : « Clôturer une intervention » et « Synchroniser les données » |
| Activité | Le parcours d’une intervention sur le terrain | Avec les branches client absent et hors ligne |
| Classes (métier) | Les entités et leurs relations | Technicien, Intervention, Client, Adresse, Pièce, Photo, Signature… avec multiplicités |
| États-transitions | Le cycle de vie d’une intervention | Tous les statuts et les événements qui les déclenchent |
| Séquence | Les échanges entre l’appli, le stockage local et l’API | Le scénario « clôture hors ligne puis synchronisation » |

Outils conseillés : PlantUML, draw.io ou Mermaid. Les sources des diagrammes (fichiers .puml, .drawio ou .md) sont versionnées dans le dépôt Git du projet.

## Étape 4 — Développement React Native

Objectif : coder une première version qui respecte votre maquette et vos diagrammes. Toute différence avec la conception doit être justifiée dans le README.

**Stack imposée :**

- React Native avec Expo, en TypeScript ;
- navigation avec React Navigation ou Expo Router ;
- API factice avec json-server, alimentée par un jeu de données d’au moins 15 interventions ;
- stockage local avec AsyncStorage ou expo-sqlite pour le hors ligne ;
- expo-image-picker (ou expo-camera) pour les photos ;
- une bibliothèque de signature, par exemple react-native-signature-canvas.

**Fonctionnalités par palier :**

| Palier | Contenu | Niveau |
| --- | --- | --- |
| 1 | Projet Expo, navigation, écrans statiques fidèles à la maquette | Obligatoire |
| 2 | Liste et fiche branchées sur l’API, changement de statut | Obligatoire |
| 3 | Compte rendu, pièces utilisées, photos, signature | Obligatoire |
| 4 | Mode hors ligne avec file de synchronisation | Attendu |
| 5 | Connexion avec jeton, tests unitaires, accessibilité vérifiée | Bonus |

**Bonnes pratiques attendues :** composants réutilisables, séparation écrans / composants / services d’accès aux données, commits réguliers et explicites, README avec instructions de lancement.