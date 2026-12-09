# Étape 1 - Règles de gestion

Brouillon établi à partir de l'énoncé et des critères d'acceptation des user stories,
avant l'entretien client. Les points marqués **(à valider)** dépendent des réponses du client
(références T1, M5, U1... vers `docs/01-questions-entretien.md`).

## Statuts d'une intervention

Planifiée, En route, Sur place, Terminée, Client absent.
Un statut supplémentaire (En pause ou Reportée) sera ajouté si les interventions peuvent
durer plusieurs jours (à valider, M5).

### Transitions autorisées au technicien

| De | Vers | Condition | Règle |
|---|---|---|---|
| Planifiée | En route | Le technicien part vers l'intervention | RG03 |
| Planifiée ou En route | Sur place | Le technicien arrive chez le client | RG04 |
| Sur place | Terminée | Compte rendu rempli et signature du client | RG08 |
| Sur place | Client absent | Motif choisi | RG09 |

Toute autre transition est refusée au technicien.

## 1. Création, affectation et accès

| N° | Règle | Source |
|---|---|---|
| RG01 | Seul le planificateur crée, affecte et replanifie les interventions. Le technicien ne crée pas d'intervention. | Énoncé ; hors périmètre (M1, à valider) |
| RG02 | Toute intervention affectée à un technicien démarre au statut "Planifiée". | Énoncé |
| RG03 | Un technicien voit uniquement les interventions qui lui sont affectées (à valider, U1). | U1 |
| RG04 | La liste du jour est triée par heure d'intervention. | US02 |
| RG05 | L'accès à l'application exige une authentification. La session reste ouverte pendant la journée et expire après une durée d'inactivité définie (à valider, T5), sans perte des données non synchronisées. | US01, US17 ; T5 |

## 2. Cycle de vie d'une intervention

| N° | Règle | Source |
|---|---|---|
| RG06 | Une intervention ne peut passer "En route" que depuis le statut "Planifiée". | US04 |
| RG07 | Une intervention ne peut passer "Sur place" que depuis "Planifiée" ou "En route". | US05 |
| RG08 | Un technicien ne peut avoir qu'une seule intervention "Sur place" à la fois. S'il en démarre une deuxième, l'application le prévient et lui propose de terminer la première. | US05 |
| RG09 | Chaque changement de statut est horodaté (heure de départ, d'arrivée, de clôture). | US04, US05 ; litiges |
| RG10 | Une intervention terminée ne peut plus être modifiée par le technicien. | Énoncé ; US11 |
| RG11 | Déclarer un client absent n'est possible que depuis le statut "Sur place" et exige de choisir un motif. Une photo peut être ajoutée. | US06 |
| RG12 | Une fois validé, le statut "Client absent" ne peut plus être modifié par le technicien. La replanification est faite par le planificateur (à valider, M4). | US06 ; M4 |
| RG13 | Une intervention de plusieurs jours reste ouverte jusqu'à la dernière visite et réapparaît chaque jour dans la liste (à valider, M5). | US19 ; M5 |

## 3. Compte rendu, pièces, photos, signature

| N° | Règle | Source |
|---|---|---|
| RG14 | Le compte rendu se saisit une fois le technicien "Sur place" et est enregistré automatiquement à chaque modification. | US07 |
| RG15 | Une pièce utilisée est saisie avec sa référence ou son libellé et une quantité strictement positive (à valider, M6). | US08 ; M6 |
| RG16 | Une pièce peut être supprimée avant la clôture, après confirmation. | US08 |
| RG17 | Les photos se prennent une fois "Sur place". Leur nombre est limité à 10 par intervention (à valider, T1). | US09 ; T1 |
| RG18 | La signature du client exige que le compte rendu soit rempli. Une zone de signature vide est refusée. | US10 |
| RG19 | La signature est enregistrée avec le nom du signataire et un horodatage. | US10 |

## 4. Clôture

| N° | Règle | Source |
|---|---|---|
| RG20 | La clôture exige un compte rendu et la signature du client. Tant qu'un élément obligatoire manque, la clôture est impossible et l'élément manquant est signalé. Les pièces sont facultatives (à valider, M6). | US11 ; M6 |
| RG21 | À la clôture, l'intervention passe "Terminée" et n'est plus modifiable (voir RG10). | US11 |

## 5. Hors ligne et synchronisation

| N° | Règle | Source |
|---|---|---|
| RG22 | Toutes les actions du technicien restent possibles sans réseau et sont enregistrées sur le téléphone. | US12 |
| RG23 | Au retour du réseau, les actions en attente sont envoyées automatiquement, dans l'ordre chronologique. | US13 |
| RG24 | Une action n'est envoyée qu'une fois : aucune perte et aucun doublon, même après une coupure pendant l'envoi. | US13 |
| RG25 | Le technicien peut consulter l'état de chaque élément : en attente, en cours, envoyé, en erreur. | US14 |
| RG26 | Si le bureau modifie une intervention pendant que le technicien est hors ligne, la règle de résolution est à définir (à valider, T2). | T2 |

## 6. Notifications et communication avec le client

| N° | Règle | Source |
|---|---|---|
| RG27 | Quand l'intervention passe "En route" et que le client a un numéro de mobile, une notification est envoyée une seule fois (service simulé). Si le numéro manque ou que le service est indisponible, le changement de statut réussit quand même. | US16 ; T4 |
| RG28 | Le bon d'intervention est généré en PDF et envoyé par le back-office après la clôture synchronisée, si une adresse e-mail est renseignée (à valider, M7). | US18 ; M7 |
| RG29 | Les boutons "Appeler" et "Itinéraire" ouvrent les applications du téléphone si le numéro ou l'adresse sont renseignés. | US15 |
