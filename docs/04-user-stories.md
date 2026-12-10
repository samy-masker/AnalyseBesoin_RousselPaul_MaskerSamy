# Étape 1 - User stories

21 user stories priorisées selon la méthode MoSCoW, avec leurs critères d'acceptation
au format Given / When / Then. Les règles de gestion citées sont dans
`docs/05-regles-de-gestion.md`, les contraintes transverses dans
`docs/06-exigences-non-fonctionnelles.md`.

Priorités mises à jour après l'entretien client du 10/12/2026 (voir `docs/02-compte-rendu.md`).

## Récapitulatif

| Priorité | Nombre | User stories |
|---|---|---|
| Must | 11 | US01 à US08, US11 à US13 |
| Should | 5 | US09, US14, US15, US17, US19 |
| Could | 2 | US10, US21 |
| Won't | 9 | voir la section "Hors périmètre" |

| N° | User story | Priorité | Règles liées |
|---|---|---|---|
| US01 | Se connecter | Must | RG05 |
| US02 | Voir mes interventions du jour | Must | RG03, RG04 |
| US03 | Consulter la fiche d'une intervention | Must | RG03 |
| US04 | Signaler que je pars | Must | RG06, RG09 |
| US05 | Signaler mon arrivée sur place | Must | RG07, RG08, RG09 |
| US06 | Déclarer un client absent | Must | RG11, RG12 |
| US07 | Rédiger le compte rendu | Must | RG14 |
| US08 | Saisir les pièces utilisées | Must | RG15, RG16 |
| US09 | Prendre des photos | Should | RG17 |
| US10 | Faire signer le client | Could | RG18, RG19 |
| US11 | Vérifier et clôturer l'intervention | Must | RG10, RG20, RG21, RG30 |
| US12 | Travailler sans réseau | Must | RG22 |
| US13 | Synchroniser au retour du réseau | Must | RG23, RG24, RG26, RG31 |
| US14 | Suivre la file de synchronisation | Should | RG25 |
| US15 | Appeler le client et lancer l'itinéraire | Should | RG29 |
| US16 | Prévenir le client que le technicien est en route | Won't (V1) | RG27 supprimée |
| US17 | Rester connecté pendant la journée | Should | RG05 |
| US18 | Envoyer le bon en PDF au client | Won't (V1) | RG28 supprimée |
| US19 | Gérer une intervention sur plusieurs jours | Should | RG13 |
| US20 | Consulter l'historique à la même adresse | Won't (V1) | - |
| US21 | Dicter le compte rendu | Could | - |

## Détail des user stories

### US01 - Se connecter

**Priorité** : Must

En tant que technicien, je veux me connecter avec mon identifiant et mon mot de passe, afin d'accéder à mes interventions.

- Given je suis sur l'écran de connexion, When je saisis des identifiants valides, Then j'arrive sur la liste de mes interventions du jour.
- Given j'ai saisi des identifiants invalides, When je valide, Then un message clair m'explique l'erreur et mon identifiant reste saisi.

### US02 - Voir mes interventions du jour

**Priorité** : Must

En tant que technicien, je veux voir mes interventions du jour triées par heure, afin de savoir où aller et dans quel ordre.

- Given j'ai 5 interventions planifiées aujourd'hui, When j'ouvre l'application, Then je vois 5 cartes triées par heure avec heure, nom du client, adresse, type de travaux et statut (icône et texte).
- Given je n'ai aucune intervention aujourd'hui, When j'ouvre l'application, Then un écran "Aucune intervention aujourd'hui" s'affiche avec un bouton Actualiser.

### US03 - Consulter la fiche d'une intervention

**Priorité** : Must

En tant que technicien, je veux ouvrir la fiche détaillée (client, adresse, équipement, travaux à faire, consignes d'accès), afin de préparer mon passage.

- Given une intervention dans ma liste, When je la touche, Then la fiche s'ouvre avec toutes les informations et uniquement les actions possibles pour son statut.
- Given je suis hors ligne, When j'ouvre la fiche, Then elle s'affiche complètement depuis les données du téléphone.
- Given je consulte la fiche, When je veux changer une information (client, adresse, travaux), Then c'est impossible : le technicien ne modifie que le statut et le compte rendu.

### US04 - Signaler que je pars

**Priorité** : Must

En tant que technicien, je veux passer l'intervention en "En route" en une seule action, afin que le planificateur sache où j'en suis.

- Given une intervention "Planifiée", When j'appuie sur "Je pars", Then son statut devient "En route" et l'heure est enregistrée.
- Given je suis hors ligne, When j'appuie sur "Je pars", Then le statut change quand même sur mon téléphone et l'action attend la synchronisation.

### US05 - Signaler mon arrivée sur place

**Priorité** : Must

En tant que technicien, je veux indiquer que je suis arrivé, afin de tracer mon heure d'arrivée.

- Given une intervention "Planifiée" ou "En route", When j'appuie sur "Je suis arrivé", Then le statut devient "Sur place" et l'heure d'arrivée est enregistrée.
- Given une autre intervention est déjà "Sur place", When j'essaie d'en démarrer une deuxième, Then l'appli me prévient et me propose de terminer la première d'abord.

### US06 - Déclarer un client absent

**Priorité** : Must

En tant que technicien, je veux déclarer le client absent avec un motif, afin de garder une preuve de mon passage.

- Given je suis "Sur place" et l'heure d'intervention est dépassée d'au moins 15 minutes, When je choisis "Client absent", Then je dois sélectionner un motif et je peux ajouter une photo avant de valider.
- Given l'heure d'intervention n'est pas dépassée de 15 minutes, When je veux déclarer le client absent, Then l'action est refusée et l'application indique le temps restant.
- Given j'ai validé, When je reviens à la fiche, Then le statut est "Client absent", je ne peux plus la modifier et le planificateur est alerté dès la synchronisation (c'est lui qui replanifie).

### US07 - Rédiger le compte rendu

**Priorité** : Must

En tant que technicien responsable de l'intervention, je veux remplir le compte rendu sous forme de formulaire structuré (cases et listes de choix), afin de remplacer le bon papier.

- Given je suis "Sur place", When je remplis le formulaire du compte rendu, Then mes réponses sont enregistrées automatiquement à chaque modification.
- Given j'ai quitté l'écran ou l'application a été fermée, When je reviens sur l'intervention, Then je retrouve mes réponses.
- Given plusieurs techniciens sont sur la même intervention, When je ne suis pas le responsable, Then je ne peux pas remplir le compte rendu.

### US08 - Saisir les pièces utilisées

**Priorité** : Must

En tant que technicien, je veux lister les pièces posées avec leur quantité, afin que le bureau puisse facturer sans me rappeler.

- Given l'écran "Pièces", When je recherche une pièce dans le catalogue et indique une quantité, Then la pièce est ajoutée à la liste avec sa quantité.
- Given une pièce absente du catalogue, When je la cherche, Then je ne peux pas l'ajouter : seuls les planificateurs modifient le catalogue.
- Given une pièce ajoutée par erreur, When je la supprime avant la clôture, Then elle disparaît après une confirmation.

### US09 - Prendre des photos

**Priorité** : Should (le client prévoit au minimum 2 photos, avant et après, et au maximum 50)

En tant que technicien, je veux photographier l'installation, afin de garder une trace de l'état avant et après.

- Given je suis "Sur place", When je prends une photo depuis l'appli, Then une miniature apparaît dans l'intervention.
- Given je valide une photo, When elle est enregistrée, Then elle est stockée dans l'espace privé de l'appli et pas dans la galerie personnelle.
- Given j'ai déjà 50 photos, When j'en ajoute une 51e, Then un message m'indique la limite.

### US10 - Faire signer le client

**Priorité** : Could (client : "pas dans l'immédiat, si le temps le permet" ; la signature n'est pas exigée pour clôturer)

En tant que technicien, je veux que le client signe sur l'écran, afin de valider le bon sans papier.

- Given le récapitulatif de l'intervention est affiché, When le client signe dans la zone prévue et saisit son nom, Then la signature est enregistrée avec son nom et l'horodatage.
- Given la zone de signature est vide, When je valide, Then la validation est refusée avec un message et un bouton "Effacer" permet de recommencer.

### US11 - Vérifier et clôturer l'intervention

**Priorité** : Must

En tant que technicien, je veux relire un récapitulatif puis clôturer, afin de terminer proprement l'intervention.

- Given le compte rendu est rempli, When je valide "Clôturer" depuis le récapitulatif, Then le statut devient "Terminée" et je ne peux plus la modifier.
- Given un élément obligatoire manque, When j'ouvre le récapitulatif, Then le bouton "Clôturer" est désactivé et l'élément manquant est signalé avec un lien direct vers l'écran concerné.
- Given le récapitulatif est affiché, When je le présente au client, Then il y retrouve le compte rendu, les pièces et les photos avant de signer (si la signature est activée).

### US12 - Travailler sans réseau

**Priorité** : Must

En tant que technicien, je veux utiliser toute l'appli sans réseau dans les caves et chaufferies, afin de ne jamais être bloqué.

- Given j'ai chargé ma journée avant de perdre le réseau, When je consulte, change un statut, saisis, photographie et fais signer, Then tout fonctionne sans message bloquant.
- Given je suis hors ligne, When j'utilise l'appli, Then un bandeau "Hors ligne : vos données sont enregistrées sur le téléphone" reste visible.

### US13 - Synchroniser au retour du réseau

**Priorité** : Must

En tant que technicien, je veux que mes données partent seules dès que le réseau revient, afin que le bureau les reçoive sans que j'y pense.

- Given des actions en attente, When le réseau revient, Then elles sont envoyées dans l'ordre chronologique sans action de ma part, avec un indicateur "Synchronisation en cours".
- Given la connexion coupe pendant l'envoi, When le réseau revient, Then l'envoi reprend sans perte ni doublon.
- Given le serveur a confirmé la réception des données d'une intervention, When la synchronisation se termine, Then ces données sont supprimées du téléphone (jamais avant la confirmation).

### US14 - Suivre la file de synchronisation

**Priorité** : Should

En tant que technicien, je veux voir ce qui est en attente, envoyé ou en erreur, afin d'être sûr que rien n'est perdu.

- Given des éléments non envoyés, When j'ouvre l'écran de synchronisation, Then je vois chaque élément avec son état (en attente, en cours, envoyé, en erreur).

### US15 - Appeler le client et lancer l'itinéraire

**Priorité** : Should

En tant que technicien, je veux appeler le client et ouvrir le GPS depuis la fiche, afin de gagner du temps et de le prévenir en cas de retard.

- Given le téléphone du client est renseigné, When j'appuie sur "Appeler", Then l'application d'appel s'ouvre avec le numéro prérempli.
- Given une adresse est renseignée, When j'appuie sur "Itinéraire", Then l'application de cartographie du téléphone s'ouvre vers cette adresse.

### US16 - Prévenir le client que le technicien est en route

**Priorité** : Won't (V1) - aucun SMS au client en première version, seul le planificateur est informé ; envoi du SMS "En route" reporté après la V1

En tant que client, je veux recevoir un SMS quand le technicien part, afin de savoir quand il arrive.

- Given une intervention "Planifiée" avec un mobile client, When le technicien passe "En route", Then l'appli appelle une seule fois le service de notification (simulé) avec le nom du technicien.
- Given aucun mobile n'est renseigné ou le service est indisponible, When le technicien passe "En route", Then le changement de statut réussit quand même, sans erreur bloquante.

### US17 - Rester connecté pendant la journée

**Priorité** : Should

En tant que technicien, je veux rester connecté sans ressaisir mon mot de passe, afin de ne pas être bloqué en cave sans réseau.

- Given je me suis connecté ce matin, When je rouvre l'appli sans réseau, Then je suis toujours connecté.
- Given ma session a expiré (ex. 7 jours d'inactivité), When j'ouvre l'appli, Then l'écran de connexion s'affiche et aucune donnée non synchronisée n'est supprimée.

### US18 - Envoyer le bon en PDF au client

**Priorité** : Won't (V1) - pas de PDF en première version ; le récapitulatif affiché à l'écran avant la signature le remplace

En tant que client, je veux recevoir mon bon d'intervention en PDF, afin d'en garder une copie.

- Given une intervention clôturée et synchronisée avec un e-mail client, When le back-office reçoit la clôture, Then un PDF du bon est généré et envoyé (côté back-office, simulé).
- Given aucun e-mail n'est renseigné, When la clôture est reçue, Then aucun envoi n'a lieu et le planificateur voit l'absence d'adresse.

### US19 - Gérer une intervention sur plusieurs jours

**Priorité** : Should (le client confirme des interventions sur plusieurs jours ; statut "Chantier en cours" = proposition de l'équipe, à confirmer)

En tant que technicien, je veux retrouver chaque jour un chantier de plusieurs jours, afin de reprendre là où je me suis arrêté.

- Given une intervention planifiée sur 3 jours, When j'appuie sur "Je suis arrivé" le premier jour, Then le statut devient "Chantier en cours".
- Given une intervention en "Chantier en cours", When j'ouvre ma liste le deuxième jour, Then elle apparaît avec la mention "Jour 2/3" sans que j'aie à changer son statut.
- Given une intervention en "Chantier en cours", When je commence une autre intervention, Then je peux la passer "Sur place" sans être bloqué.

### US20 - Consulter l'historique à la même adresse

**Priorité** : Won't (V1) - le technicien n'a pas accès à ses interventions précédentes : les données sont supprimées du téléphone après synchronisation

En tant que technicien, je veux voir les dernières interventions faites à cette adresse, afin de connaître l'installation avant d'arriver.

- Given une adresse avec des interventions passées, When j'ouvre la fiche, Then je vois les dernières interventions (date, type, compte rendu en lecture seule).
- Given je suis hors ligne, When j'ouvre la fiche, Then l'historique chargé avec ma journée reste visible.

### US21 - Dicter le compte rendu

**Priorité** : Could

En tant que technicien portant des gants, je veux dicter mon compte rendu, afin d'éviter la saisie au clavier.

- Given le champ compte rendu est actif, When j'appuie sur l'icône micro et je parle, Then le texte dicté s'insère au curseur et reste modifiable.
- Given la dictée est indisponible (pas de reconnaissance hors ligne), When j'ouvre le champ, Then l'icône est masquée ou un message l'explique, sans bloquer la saisie au clavier.

## Hors périmètre (Won't)

| Élément exclu | Précision |
|---|---|
| Facturation depuis l'appli | Hors périmètre : le bureau facture à partir des données saisies (voir US08) |
| Gestion des stocks, scan de pièces | Hors périmètre |
| Paiement en ligne | Hors périmètre |
| Envoi réel des SMS | Simulé par un appel factice (voir US16) |
| Back-office web des planificateurs | Simulé par json-server ou sqlite |
| Création d'intervention par le technicien | Réservée aux planificateurs (voir RG01) |
| SMS au client au départ du technicien (US16) | Hors V1 : seul le planificateur est informé ; envoi reporté après la V1 (entretien du 10/12) |
| Bon d'intervention en PDF (US18) | Hors V1 : un récapitulatif est affiché à l'écran avant la signature |
| Historique des interventions à la même adresse (US20) | Hors V1 : le technicien n'a pas accès à ses interventions précédentes (suppression après synchronisation) |
