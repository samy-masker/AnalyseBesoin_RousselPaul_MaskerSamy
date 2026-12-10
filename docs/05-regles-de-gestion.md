# Étape 1 - Règles de gestion

Document mis à jour après l'entretien client du 10/12/2026 (voir `docs/02-compte-rendu.md`).
Les points marqués **(à valider)** n'ont pas été abordés ou restent à confirmer
(références M, U, T, D vers `docs/01-questions-entretien.md`).

## Statuts d'une intervention

Planifiée, En route, Sur place, Terminée, Client absent, Interrompue, Chantier en cours.

- Terminée : l'intervention est finie et s'est bien déroulée.
- Interrompue : arrêt non prévu (incident), avec un sous-statut : temps insuffisant, pièce manquante ou problème technique.
- Chantier en cours : intervention prévue sur plusieurs jours (proposition de l'équipe, à confirmer).

### Transitions autorisées au technicien

| De | Vers | Condition | Règle |
|---|---|---|---|
| Planifiée | En route | Le technicien part vers l'intervention | RG06 |
| Planifiée ou En route | Sur place | Le technicien arrive chez le client | RG07 |
| Planifiée ou En route | Chantier en cours | Arrivée sur une intervention prévue sur plusieurs jours | RG13 |
| Sur place ou Chantier en cours | Terminée | Compte rendu rempli (et signature si elle est activée) | RG20 |
| Sur place | Client absent | 15 minutes après l'heure d'intervention, motif choisi | RG11 |
| Sur place ou Chantier en cours | Interrompue | Sous-statut choisi | RG32 |

Toute autre transition est refusée au technicien.

## 1. Création, affectation et accès

| N° | Règle | Source |
|---|---|---|
| RG01 | Seul le planificateur crée, affecte et replanifie les interventions. Le technicien ne crée ni ne modifie d'intervention : il change seulement le statut et envoie le compte rendu. | Entretien (M1) |
| RG02 | Toute intervention affectée à un technicien démarre au statut "Planifiée". | Énoncé |
| RG03 | Un technicien voit uniquement les interventions qui lui sont affectées. Plusieurs techniciens peuvent être affectés à une même intervention. | Entretien (U1) |
| RG04 | La liste du jour est triée par heure d'intervention. | US02 |
| RG05 | L'accès à l'application exige une authentification. La session reste ouverte pendant la journée et expire après une durée d'inactivité définie (à valider, T5), sans perte des données non synchronisées. | US01, US17 ; T5 |

## 2. Cycle de vie d'une intervention

| N° | Règle | Source |
|---|---|---|
| RG06 | Une intervention ne peut passer "En route" que depuis le statut "Planifiée". | US04 |
| RG07 | Une intervention ne peut passer "Sur place" que depuis "Planifiée" ou "En route". | US05 |
| RG08 | Un technicien ne peut avoir qu'une seule intervention "Sur place" à la fois. S'il en démarre une deuxième, l'application le prévient et lui propose de terminer la première. Une intervention "Chantier en cours" ne compte pas dans cette limite. | US05 ; RG13 |
| RG09 | Chaque changement de statut est horodaté (heure de départ, d'arrivée, de clôture). | US04, US05 ; litiges |
| RG10 | Une intervention terminée ne peut plus être modifiée par le technicien. | Énoncé ; US11 |
| RG11 | Déclarer un client absent n'est possible que depuis le statut "Sur place", au moins 15 minutes après l'heure d'intervention, et exige de choisir un motif. Une photo peut être ajoutée. Le planificateur est alerté. | US06 ; entretien (M4) |
| RG12 | Une fois validé, le statut "Client absent" ne peut plus être modifié par le technicien. La replanification est automatique ou faite par le planificateur. Aucun message n'est envoyé au client en V1 (voir RG27). | US06 ; entretien (M4) |
| RG13 | Une intervention prévue sur plusieurs jours passe au statut "Chantier en cours" dès la première arrivée du technicien. Elle réapparaît chaque jour dans la liste jusqu'à la fin prévue, sans action quotidienne (proposition de l'équipe, à confirmer). | US19 ; entretien (M5) |

## 3. Compte rendu, pièces, photos, signature

| N° | Règle | Source |
|---|---|---|
| RG14 | Le compte rendu est un formulaire structuré, rempli une fois le technicien "Sur place" et enregistré automatiquement à chaque modification. Seul le technicien responsable de l'intervention le remplit. | US07 ; entretien (M6, U1) |
| RG15 | Une pièce utilisée est choisie dans le catalogue de références, avec une quantité strictement positive. Le catalogue n'est modifiable que par les planificateurs. | US08 ; entretien (M6) |
| RG16 | Une pièce peut être supprimée avant la clôture, après confirmation. | US08 |
| RG17 | Les photos se prennent une fois "Sur place". Au minimum 2 photos sont attendues (avant et après), au maximum 50 par intervention. | US09 ; entretien (T1) |
| RG18 | La signature du client est facultative en première version. Lorsqu'elle est activée, elle exige que le compte rendu soit rempli et une zone vide est refusée. | US10 ; entretien |
| RG19 | La signature est enregistrée avec le nom du signataire et un horodatage. | US10 |

## 4. Clôture

| N° | Règle | Source |
|---|---|---|
| RG20 | La clôture exige un compte rendu. La signature n'est pas exigée en première version ; si elle est activée plus tard, elle devient obligatoire. Tant qu'un élément obligatoire manque, la clôture est impossible et l'élément manquant est signalé. Les pièces sont facultatives (à valider, M6). | US11 ; entretien ; M6 |
| RG21 | À la clôture, l'intervention passe "Terminée" et n'est plus modifiable (voir RG10). | US11 |

## 5. Hors ligne et synchronisation

| N° | Règle | Source |
|---|---|---|
| RG22 | Toutes les actions du technicien restent possibles sans réseau pendant l'intervention et sont enregistrées sur le téléphone. Le technicien est supposé reconnecté entre deux interventions. | US12 ; entretien (T1) |
| RG23 | Au retour du réseau, les actions en attente sont envoyées automatiquement, dans l'ordre chronologique. | US13 |
| RG24 | Une action n'est envoyée qu'une fois : aucune perte et aucun doublon, même après une coupure pendant l'envoi. | US13 |
| RG25 | Le technicien peut consulter l'état de chaque élément : en attente, en cours, envoyé, en erreur. | US14 |
| RG26 | Un planificateur ne peut plus modifier une intervention dès qu'elle passe au statut "Sur place" ou "Chantier en cours". Le cas d'un changement fait hors ligne au même moment n'a pas été abordé. | Entretien (T2) |

## 6. Notifications et communication avec le client

| N° | Règle | Source |
|---|---|---|
| RG27 | Pas de SMS au client en V1 : seul le planificateur est informé du changement de statut. L'envoi du SMS "En route" est reporté après la V1. | US16 ; entretien (T4) |
| RG28 | Supprimée en première version : pas de PDF, un récapitulatif est affiché à l'écran (voir RG30). | US18 ; entretien (M7) |
| RG29 | Les boutons "Appeler" et "Itinéraire" ouvrent les applications du téléphone si le numéro ou l'adresse sont renseignés. | US15 |

## 7. Compléments issus de l'entretien (10/12/2026)

| N° | Règle | Source |
|---|---|---|
| RG30 | Un récapitulatif de l'intervention (compte rendu, pièces, photos) est affiché avant la signature et avant la clôture. | Entretien (M7) ; US11 |
| RG31 | Les données d'une intervention sont supprimées du téléphone une fois l'intervention terminée et leur réception confirmée par le serveur. Aucune suppression avant cette confirmation. Le technicien n'a pas accès à ses interventions précédentes. | Entretien (D3) ; US13 |
| RG32 | Une intervention peut être "Interrompue" avec un sous-statut obligatoire : temps insuffisant, pièce manquante ou problème technique. "Interrompue" indique un arrêt non prévu ; la replanification est faite par le planificateur. | Entretien (M5) |
| RG33 | Aucune géolocalisation du technicien n'est collectée. La signature n'a pas de valeur juridique en V1. | Entretien (D5, D6) |
