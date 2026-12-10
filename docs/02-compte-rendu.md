# Étape 1 - Compte rendu de l'entretien client

| | |
|---|---|
| Date | 10/12/2026 |
| Interlocuteur | Karim Benali, directeur des opérations (client fictif) |
| Équipe | Masker Samy, Roussel Paul |

Non abordé = question non posée à l'entretien (pas de réponse du client).

### Métier

| N° | Question | Réponse |
|---|---|---|
| M1 | Qui crée les interventions et comment arrivent-elles dans l'application ? Un technicien peut-il en créer une sur place (urgence, travaux complémentaires) ? | Seul les planificateurs peuvent créer des interventions, les techniciens ne peuvent ni en créer, ni en modifier, seulement changer le statut et envoyer le compte rendu |
| M2 | Quelles informations doivent figurer sur la fiche d'une intervention (adresse, type d'équipement, historique, consignes d'accès, contact client, durée prévue) ? | Non abordé. |
| M3 | Quels sont les statuts exacts d'une intervention et qui peut en changer ? Existe-t-il d'autres cas que en route, sur place, terminée, client absent (reportée, annulée, en attente de pièce) ? | Statuts : Planifiée, En route, Sur place, Terminée (finie et bien déroulée), Client absent, Interrompue (arrêt non prévu, avec sous-statut), Chantier en cours (hypothèse de l'équipe, voir M5). Le technicien change le statut ; seuls les planificateurs créent et replanifient. |
| M4 | Que se passe-t-il si le client est absent : combien de temps attend-on, faut-il une preuve (photo, heure), qui replanifie ? | 15 minutes après l'heure d'intervention sans client, le technicien peut saisir le statut "Client absent". Le planificateur est alerté via l'application. Replanification automatique ou par les planificateurs. Pas de message au client en V1. |
| M5 | Une intervention peut-elle durer plusieurs jours ou être interrompue (pièce manquante) ? Comment la reprend-on ? | Il existe plusieurs type d'intervention : dépannage, installation, maintenance. Si une intervention prend fin sans qu'elle soit terminée, elle prends le statut "interrompue" avec plusieurs sous statut comme "temps insuffisant", "pièce manquante" ou "problème technique". L'intervention peut donc prendre fin avant la fin du temps impartie si elle a été terminé plus tôt ou si le technicien a rencontré un imprévu, a découvert qu'une pièce est manquante, etc. Si l'intervention nécessite plusieurs jours dès l'écriture du contrat, elle prend le statut "Chantier en cours" jusqu'au dernier jour, où elle pourra passer en "Terminée" (statut proposé par l'équipe, à confirmer). |
| M6 | Le compte rendu est-il un texte libre ou un formulaire structuré (cases, listes de choix) ? Les pièces viennent-elles d'un catalogue avec références, ou en saisie libre avec quantité ? | Le compte rendu est un formulaire structuré, les pièces viennent d'un catalogue avec des référence que seul les planificateurs pourront modifier. |
| M7 | Le bon d'intervention doit-il être envoyé au client en PDF ? Par quel canal, et à quel moment ? | Le bon d'intervention doit être envoyé par mail au client, mais n'est pas prévu pour la v1 |
| M8 | Une intervention terminée peut-elle être corrigée ou rouverte ? Par qui ? | Un technicien ne peut plus modifier une intervention terminée.|
| M9 | La signature du client est-elle obligatoire pour clôturer une intervention ? | Pas dans l'immédiat, si le temps le permet. |

### Utilisateurs

| N° | Question | Réponse |
|---|---|---|
| U1 | Un technicien voit-il uniquement ses interventions, ou aussi celles des collègues ? Peut-il y avoir deux techniciens sur une même intervention ? | Un technicien ne voit que ses interventions. Il peut y avoir plusieurs techniciens sur la même intervention, mais seulement (le responsable de l'intervention) peut remplir le compte rendu. |
| U2 | Quel est le niveau d'aisance numérique réel des techniciens ? Une formation est-elle prévue ? Faut-il une aide intégrée à l'appli ? | Pas de formation est prévue, seulement un manuel d'utilisation. Leur aisance numérique est décrit dans les persona |
| U3 | Dans quelles conditions l'appli est-elle utilisée (gants, froid, pluie, soleil, une seule main, bruit) ? | Non abordé. |
| U4 | Les téléphones sont-ils fournis par l'entreprise ou personnels ? Quelles versions Android et iOS faut-il supporter au minimum ? | Les téléphones sont fournis par l'entreprise ou personnel. Pas de versions d'android et ios minimum renseignées. |
| U5 | Qui signe : le titulaire, le gardien, le syndic ? Que fait-on si le signataire n'est pas le titulaire du contrat ? | Le ou les signataires possibles doivent être renseignés en amont lors de l'écriture du contrat. |

### Contraintes techniques

| N° | Question | Réponse |
|---|---|---|
| T1 | Combien de temps un technicien peut-il rester sans réseau (quelques minutes, une journée entière) ? Combien de photos par intervention ? | Un technicien peur rester sans réseau seulement pendant la durée de l'intervention, il sensé être connecté au réseau obligatoirement entre les interventions. Photos : minimum 2 (avant et après), maximum 50. |
| T2 | Si le planificateur modifie une intervention pendant que le technicien est hors ligne, qui a priorité à la synchronisation ? | Un planificateur ne peut plus modifier une intervention a partir du moment ou elle prends le statut "sur place". |
| T3 | Que veut dire "temps réel" pour les planificateurs : immédiat, une minute, quelques minutes ? | Non abordé. |
| T4 | Pour le SMS "technicien en route" : à quel moment est-il envoyé, avec quel texte, et que fait-on si le numéro est absent ou l'envoi échoue ? | Le sms "technicien en route" est envoyer quand le statut de l'intervention passe en "en route" mais n'est pas prévu pour la v1. |
| T5 | Comment le technicien se connecte-t-il (identifiant et mot de passe, biométrie) ? Que se passe-t-il en cas de perte ou vol du téléphone ? | Identifiant et mot de passe. Le reste n'a pas été abordé. |
| T6 | Doit-on se brancher à des systèmes existants (ERP, logiciel de planning, facturation) ? Existe-t-il déjà une API ? | Non. Aucune api ou backend existe pour le moment. |
| T7 | Quels sont le budget, la taille de l'équipe côté client, la date exacte de livraison ("printemps") et le mode de déploiement (stores ou diffusion interne) ? | Non abordé. |

### Données et RGPD

| N° | Question | Réponse |
|---|---|---|
| D1 | Quelles données personnelles des clients seront stockées (nom, adresse, téléphone, signature, photos du logement) ? | Non abordé. |
| D2 | Pendant combien de temps conserve-t-on ces données (garantie, litige) ? Y a-t-il des obligations légales ? | Durée conventionnel régis par le rgpd puis archivage. |
| D3 | Les données restent-elles sur le téléphone après synchronisation ? Faut-il les chiffrer et les supprimer ? | Une fois l'intervention terminée et synchronisée, plus aucune information n'est gardée sur le téléphone. Il ne peux pas non plus accéder a ses précédentes interventions. |
| D4 | Les photos peuvent montrer l'intérieur d'un logement ou des personnes : faut-il recueillir l'accord du client, et comment ? | L'accord du client est demandé en amont lors de l'écriture du contrat. |
| D5 | La position GPS du technicien est-elle collectée ? En continu ou seulement aux changements de statut ? Les salariés sont-ils informés ? | Pas de géolocalisation du technicien. On fait confiance. |
| D6 | Existe-t-il un DPO ou un registre des traitements chez Thermia ? La signature électronique doit-elle avoir une valeur légale particulière ? | Pas de dpo ou de registre des traitements fournis. La signature électronique n'est pas prévu pour la V1, du moins pas avec une valeur juridique. |

## Corrections du client sur notre compréhension

Les techniciens ont du mal avec les SMS : centraliser un maximum d'informations dans l'application. Après l'intervention, le technicien envoie son compte rendu et les planificateurs mettent à jour le planning.
