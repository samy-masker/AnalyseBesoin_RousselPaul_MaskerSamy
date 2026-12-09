# Étape 1 - Questions pour l'entretien client

Client : Thermia Services (interlocuteur : Karim Benali, directeur des opérations)
Projet : Thermia Terrain, application mobile des techniciens

## 1. Compréhension du besoin (à faire valider par le client)

**Objectif** : supprimer le papier en permettant aux techniciens de gérer leurs interventions
depuis un téléphone, y compris sans réseau, et de donner aux planificateurs une vue en temps réel.

**Ce que dit le message de Karim**

- Voir les interventions du jour (adresse, travaux à réaliser).
- Sur place : signaler l'arrivée, noter ce qui a été fait, saisir les pièces, prendre des photos,
  faire signer le client à l'écran.
- Fonctionner sans réseau (caves, chaufferies).
- Planificateurs : suivi en temps réel. Client : message quand le technicien est en route.
- Utilisation très simple, avec des gants. Android et quelques iPhone.
- Première version pour le printemps.

**Ce qui manque ou reste ambigu**

- Qui crée les interventions, et comment arrivent-elles dans l'appli ?
- Que se passe-t-il quand le client est absent ?
- Une intervention peut-elle durer plusieurs jours ?
- Le bon doit-il être envoyé au client en PDF ?
- Quelles données personnelles sont stockées, et combien de temps ?
- Que signifie précisément "temps réel" et "pas de réseau" ?
- Budget, équipe, date exacte de livraison.

## 2. Questions par thème

### Métier

| N° | Question | Pourquoi on la pose |
|---|---|---|
| M1 | Qui crée les interventions et comment arrivent-elles dans l'application ? Un technicien peut-il en créer une sur place (urgence, travaux complémentaires) ? | Définit le périmètre : lecture seule ou création |
| M2 | Quelles informations doivent figurer sur la fiche d'une intervention (adresse, type d'équipement, historique, consignes d'accès, contact client, durée prévue) ? | Contenu des écrans et modèle de données |
| M3 | Quels sont les statuts exacts d'une intervention et qui peut en changer ? Existe-t-il d'autres cas que en route, sur place, terminée, client absent (reportée, annulée, en attente de pièce) ? | Cycle de vie, diagramme d'états |
| M4 | Que se passe-t-il si le client est absent : combien de temps attend-on, faut-il une preuve (photo, heure), qui replanifie ? | Règle de gestion et parcours alternatif |
| M5 | Une intervention peut-elle durer plusieurs jours ou être interrompue (pièce manquante) ? Comment la reprend-on ? | Gestion des reprises et des statuts |
| M6 | Le compte rendu est-il un texte libre ou un formulaire structuré (cases, listes de choix) ? Les pièces viennent-elles d'un catalogue avec références, ou en saisie libre avec quantité ? | Complexité de la saisie et exploitation ensuite |
| M7 | Le bon d'intervention doit-il être envoyé au client en PDF ? Par quel canal, et à quel moment ? | Fonctionnalité éventuellement hors MVP |
| M8 | Une intervention terminée peut-elle être corrigée ou rouverte ? Par qui ? | Règle de gestion sur la clôture |

### Utilisateurs

| N° | Question | Pourquoi on la pose |
|---|---|---|
| U1 | Un technicien voit-il uniquement ses interventions, ou aussi celles des collègues ? Peut-il y avoir deux techniciens sur une même intervention ? | Droits d'accès et affectation |
| U2 | Quel est le niveau d'aisance numérique réel des techniciens ? Une formation est-elle prévue ? Faut-il une aide intégrée à l'appli ? | Simplicité de l'interface |
| U3 | Dans quelles conditions l'appli est-elle utilisée (gants, froid, pluie, soleil, une seule main, bruit) ? | Taille des zones tactiles, contrastes |
| U4 | Les téléphones sont-ils fournis par l'entreprise ou personnels ? Quelles versions Android et iOS faut-il supporter au minimum ? | Compatibilité et tests |
| U5 | Qui signe : le titulaire, le gardien, le syndic ? Que fait-on si le signataire n'est pas le titulaire du contrat ? | Écran de signature et données associées |

### Contraintes techniques

| N° | Question | Pourquoi on la pose |
|---|---|---|
| T1 | Combien de temps un technicien peut-il rester sans réseau (quelques minutes, une journée entière) ? Combien de photos par intervention ? | Taille du stockage local et file de synchro |
| T2 | Si le planificateur modifie une intervention pendant que le technicien est hors ligne, qui a priorité à la synchronisation ? | Gestion des conflits |
| T3 | Que veut dire "temps réel" pour les planificateurs : immédiat, une minute, quelques minutes ? | Choix technique (polling, push) |
| T4 | Pour le SMS "technicien en route" : à quel moment est-il envoyé, avec quel texte, et que fait-on si le numéro est absent ou l'envoi échoue ? | Déclencheur et cas d'erreur |
| T5 | Comment le technicien se connecte-t-il (identifiant et mot de passe, biométrie) ? Que se passe-t-il en cas de perte ou vol du téléphone ? | Authentification et sécurité |
| T6 | Doit-on se brancher à des systèmes existants (ERP, logiciel de planning, facturation) ? Existe-t-il déjà une API ? | Intégration, périmètre |
| T7 | Quels sont le budget, la taille de l'équipe côté client, la date exacte de livraison ("printemps") et le mode de déploiement (stores ou diffusion interne) ? | Faisabilité et planning |

### Données et RGPD

| N° | Question | Pourquoi on la pose |
|---|---|---|
| D1 | Quelles données personnelles des clients seront stockées (nom, adresse, téléphone, signature, photos du logement) ? | Inventaire des données |
| D2 | Pendant combien de temps conserve-t-on ces données (garantie, litige) ? Y a-t-il des obligations légales ? | Durée de conservation |
| D3 | Les données restent-elles sur le téléphone après synchronisation ? Faut-il les chiffrer et les supprimer ? | Sécurité du stockage local |
| D4 | Les photos peuvent montrer l'intérieur d'un logement ou des personnes : faut-il recueillir l'accord du client, et comment ? | Consentement et minimisation |
| D5 | La position GPS du technicien est-elle collectée ? En continu ou seulement aux changements de statut ? Les salariés sont-ils informés ? | Géolocalisation, RGPD salariés |
| D6 | Existe-t-il un DPO ou un registre des traitements chez Thermia ? La signature électronique doit-elle avoir une valeur légale particulière ? | Conformité et valeur de la preuve |

## 3. Priorités pour l'entretien

Si le temps manque, poser en priorité : **M1, M3, M4, T1, T2, T4, D1, D2**.
Ce sont celles qui changent le plus la conception.
