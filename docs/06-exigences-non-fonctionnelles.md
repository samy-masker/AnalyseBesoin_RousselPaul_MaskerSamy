# Étape 1 - Exigences non fonctionnelles

Document mis à jour après l'entretien client du 10/12/2026 (voir `docs/02-compte-rendu.md`).
Les points marqués **(à valider)** dépendent des réponses du client. Les références
(T1, U4, D2...) renvoient aux questions de `docs/01-questions-entretien.md`.

## 1. Fonctionnement hors ligne

| N° | Exigence | Critère de vérification | Origine |
|---|---|---|---|
| ENF01 | L'application permet de réaliser une intervention complète sans réseau : consulter, changer le statut, saisir le compte rendu et les pièces, prendre des photos, faire signer si la signature est activée. Cela doit tenir pendant toute la durée de l'intervention ; le technicien est supposé reconnecté entre deux interventions. | En mode avion, le parcours complet est réalisable sans message bloquant. | Message du client (caves, chaufferies) ; US03, US12 |
| ENF02 | Les données saisies sont enregistrées localement dès la saisie et ne sont jamais perdues (fermeture de l'application, redémarrage, batterie vide). | Après fermeture forcée puis réouverture, les données saisies sont retrouvées. | US07, US12 |
| ENF03 | La synchronisation démarre automatiquement au retour du réseau, dans l'ordre chronologique, sans perte ni doublon, et reprend après une coupure. | Une coupure pendant l'envoi puis le retour du réseau n'entraîne ni perte ni doublon. | US13 |
| ENF04 | L'état est visible en permanence : hors ligne, synchronisation en cours, éléments en attente, envoyés ou en erreur. | Bandeau "Hors ligne" visible ; écran de file de synchronisation. | US12, US14 |
| ENF05 | Un planificateur ne peut plus modifier une intervention dès qu'elle passe "Sur place" ou "Chantier en cours" ; le technicien n'envoie que son statut et son compte rendu. | Une modification du planificateur après "Sur place" est refusée et aucune donnée du technicien n'est écrasée à la synchronisation. | Entretien (T2) |

## 2. Accessibilité et ergonomie terrain

| N° | Exigence | Critère de vérification | Origine |
|---|---|---|---|
| ENF06 | Toutes les zones tactiles font au moins 48 x 48 px, avec un espacement suffisant pour éviter les erreurs de pression avec des gants. | Vérifié sur chaque écran de la maquette puis de l'application. | Énoncé ; message du client (gants) |
| ENF07 | Contrastes suffisants, y compris en plein jour et en cave mal éclairée : texte/fond d'au moins 4,5:1 et éléments d'interface (boutons, icônes) d'au moins 3:1. | Mesuré avec un outil de contraste. | Énoncé ; référence WCAG AA |
| ENF08 | Texte lisible sans effort : corps de texte d'au moins 16 px (hypothèse d'équipe), taille de police du système respectée. | Vérifié sur la maquette et sur un téléphone réel. | Persona Alain |
| ENF09 | Un statut n'est jamais indiqué par la couleur seule : icône et texte. | Chaque statut a une icône et un libellé. | Énoncé (icônes de statut) |
| ENF10 | Interface simple : une action principale par écran, boutons avec texte et icône, vocabulaire du métier, aucun geste caché, confirmation visible de chaque enregistrement. | Revue de la maquette en se mettant à la place du persona Alain. | Personas ; message du client |
| ENF11 | Les saisies longues au clavier peuvent être évitées : listes de choix, saisie rapide, dictée vocale (Could). | Au moins un mode de saisie rapide sur le compte rendu. | US07, US21 |

## 3. Sécurité

| N° | Exigence | Critère de vérification | Origine |
|---|---|---|---|
| ENF12 | Seuls les techniciens authentifiés accèdent à l'application (identifiant et mot de passe). | Accès refusé sans authentification valide. | US01 |
| ENF13 | Un technicien n'accède qu'à ses propres interventions (à valider, U1). | Un technicien ne voit pas les interventions d'un collègue. | U1 |
| ENF14 | La session reste ouverte pendant la journée sans ressaisie du mot de passe, puis expire après une durée d'inactivité définie (à valider, T5), sans perdre les données non synchronisées. | Session expirée : écran de connexion, données locales conservées. | US17 ; T5 |
| ENF15 | Les échanges avec l'API sont chiffrés (HTTPS) en production et le jeton de session est conservé dans un stockage sécurisé du téléphone, jamais en clair. L'API factice de développement peut rester en HTTP local. | Revue du code et de la configuration. | Bonne pratique ; palier 5 |
| ENF16 | Les photos sont stockées dans l'espace privé de l'application, pas dans la galerie personnelle du technicien. | Une photo prise n'apparaît pas dans la galerie du téléphone. | US09 |
| ENF17 | Les actions clés (départ, arrivée, clôture, signature) sont horodatées, et une intervention clôturée n'est plus modifiable par le technicien, pour garder une preuve en cas de litige. | Horodatages présents ; modification refusée après clôture. | US04, US05, US11 ; contexte (litiges) |

## 4. RGPD et données personnelles

| N° | Exigence | Critère de vérification | Origine |
|---|---|---|---|
| ENF18 | Seules les données nécessaires sont collectées : nom, adresse et téléphone du client, signature, photos de chantier. | Revue du modèle de données. | D1 |
| ENF19 | Les données personnelles ont une durée de conservation définie (à valider, D2). Sur le téléphone, elles sont supprimées après synchronisation réussie et à la déconnexion (à valider, D3). | Durée documentée ; purge locale vérifiée. | D2, D3 |
| ENF20 | Les photos ne montrent pas de personnes ni d'éléments personnels inutiles. L'accord du client est demandé en amont, lors de l'écriture du contrat. | Consigne affichée dans l'écran photos. | Entretien (D4) |
| ENF21 | La position GPS du technicien n'est pas suivie en continu ; seules les heures des changements de statut sont enregistrées (à valider, D5). Le MVP n'utilise pas la géolocalisation. | Aucune collecte de position dans l'application. | D5 |
| ENF22 | Les droits des personnes (accès, rectification, effacement) et le registre des traitements sont traités avec le client (à valider, D6). La signature sert uniquement de preuve de passage. | Point abordé lors de l'entretien. | D6 |

## 5. Compatibilité

| N° | Exigence | Critère de vérification | Origine |
|---|---|---|---|
| ENF23 | Une seule application React Native (Expo) avec le même parcours et le même comportement sur Android et iPhone. | Test sur au moins un Android et un iPhone (ou émulateurs). | Énoncé ; persona Théo |
| ENF24 | Les versions minimales d'Android et d'iOS sont définies avec le client selon les téléphones des techniciens (à valider, U4). | Versions notées dans le compte rendu. | U4 |
| ENF25 | Mise en page de référence en 390 x 844, adaptée aux petits écrans et fluide sur un Android d'entrée de gamme. | Test sur un petit écran et sur un appareil modeste. | Énoncé ; persona Alain |

## 6. Performance

| N° | Exigence | Critère de vérification | Origine |
|---|---|---|---|
| ENF26 | La liste du jour s'affiche depuis le stockage local sans attendre le réseau, en moins de 2 secondes (hypothèse d'équipe). | Chronométré sur un téléphone en mode avion. | US02 |

## 7. À valider après l'entretien

T1 (durée hors ligne), T2 (conflits), T5 (session), U1 (périmètre des interventions),
U4 (versions Android et iOS), D1 à D6 (données personnelles et RGPD).

## 7. Compléments issus de l'entretien (10/12/2026)

- **ENF27** : les données d'une intervention sont supprimées du téléphone une fois l'intervention terminée et leur réception confirmée par le serveur ; le technicien n'a pas accès à ses interventions précédentes.
- **ENF28** : les données sont conservées côté serveur pour une durée conventionnelle régie par le RGPD, puis archivées.
- **ENF29** : aucune géolocalisation du technicien n'est collectée.

Réponses obtenues à l'entretien : T1 (hors réseau seulement pendant l'intervention, 2 à 50 photos), T2, T5 (identifiant et mot de passe), T6 (aucune API existante), D2 à D6.
Restent à valider (non abordés) : T3, T7, U3, U4, D1.
