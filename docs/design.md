# Thermia Terrain - Design et conventions

Document de référence pour la maquette Figma (étape 2) et le développement (étape 4).
À lire avec : `docs/03-personas.md`, `docs/04-user-stories.md`, `docs/05-regles-de-gestion.md`, `docs/06-exigences-non-fonctionnelles.md`.

---

## 1. Contexte technique

- Application mobile : React Native + Expo.
- API de développement : `json-server` (REST sur `db.json`, aucun backend maison). Endpoints : `GET`, `POST`, `PATCH`.
- Hors ligne : stockage local persistant et file de synchronisation. Chaque action en file porte un identifiant unique (RG24) pour éviter tout doublon au rejeu.
- Modélisation : diagrammes UML dans `docs/uml/` (Mermaid ou PlantUML).
- Git : une branche par livrable, pull request relue avant fusion.

Choix techniques à valider en équipe avant de les figer : TypeScript strict, bibliothèque de navigation, stockage local, gestion d'état.

---

## 2. Utilisateurs et contexte d'usage

- Technicien en intervention : debout, souvent d'une main, parfois avec des gants, en extérieur au soleil ou en cave sombre, réseau absent ou instable.
- Alain (56 ans, peu à l'aise avec le numérique) est le cas de référence. Si l'écran lui convient, il convient à Théo (24 ans).
- Chaque écran répond à une seule question : "Qu'est-ce que je fais maintenant ?"
- Format de référence : 390 x 844 px (ENF compatibilité).

---

## 3. Direction visuelle

### Structure : celle des applications de terrain du marché
La structure s'inspire des applications de gestion d'interventions existantes (référence étudiée : FieldPulse) :
- en-tête bleu foncé avec les informations clés de la journée ;
- panneau blanc qui chevauche l'en-tête pour l'action du moment ;
- listes groupées sur fond gris clair, statut aligné à droite ;
- barre d'onglets en bas ;
- planning par créneaux horaires avec sélecteur Jour / Semaine / Liste ;
- fiche intervention avec la progression du statut en frise.

On ne reprend ni leur nom, ni leur logo, ni leurs couleurs, ni leurs fonctions hors périmètre (création de clients, devis, factures, planning d'équipe, dispatch, carte).

### Identité : chaud et froid
- Bleu nuit (froid) pour la structure, orange "flamme" (chaud) pour l'action et l'intervention en cours. Rappel direct du métier (chauffage, climatisation).
- Le planning se lit comme une température : à venir = froid (bleu), en cours = chaud (flamme), passé = neutre (gris).

---

## 4. Palette

Mode clair uniquement en V1 (lisibilité au soleil). Tous les contrastes ont été calculés (WCAG : 4.5:1 pour le texte, 3:1 pour les éléments d'interface).

### Base

| Rôle | Valeur | Usage | Contraste |
|---|---|---|---|
| Bleu nuit | `#14213D` | En-têtes, onglet actif, texte des boutons secondaires | 16:1 sur blanc |
| Bleu nuit clair | `#22335A` | Fond du sélecteur Jour / Semaine / Liste, avatar | - |
| Texte sur bleu nuit (secondaire) | `#B8C2D6` | Libellés secondaires dans l'en-tête | 8.9:1 sur bleu nuit |
| Flamme | `#C2410C` | Bouton principal, jour sélectionné, intervention active | 5.2:1 sur blanc, texte blanc 5.2:1 |
| Flamme clair | `#FF9B6A` | Accents sur fond bleu nuit (anneau, frise, chiffres) | 7.7:1 sur bleu nuit |
| Ambre clair | `#FFB547` | Mot "Hors ligne" sur fond bleu nuit | 9.1:1 sur bleu nuit |
| Fond | `#F2F3F5` | Fond des écrans sous l'en-tête | - |
| Surface | `#FFFFFF` | Panneaux, listes, barre d'onglets | - |
| Encre | `#16202E` | Texte principal | 14:1 et plus |
| Encre secondaire | `#5B6670` | Texte d'appoint, onglets inactifs | 5.9:1 sur blanc, 5.3:1 sur fond |
| Contour | `#767F88` | Bordure des boutons secondaires et des champs | 4.1:1 sur blanc, 3.7:1 sur fond |
| Contour sur bleu nuit | `#8792A8` | Étapes à venir de la frise de statut | 5.1:1 sur bleu nuit |
| Séparateur | `#E3E6EA` | Lignes entre éléments de liste (décoratif) | - |
| Information | `#1F4E8C` | Liens ("Voir le planning complet") | 8.3:1 sur blanc |

### Statuts (les 7 statuts des règles de gestion)

| Statut | Texte et symbole | Créneau du planning | Symbole (16 px) |
|---|---|---|---|
| Planifiée | Bleu `#1F4E8C` | Fond `#E4ECF7` | Cercle vide |
| En route | Flamme `#C2410C` | Fond flamme plein, texte blanc | Cercle avec flèche |
| Sur place | Flamme `#C2410C` | Fond flamme plein, texte blanc | Cercle avec point plein |
| Chantier en cours | Violet `#6D3FA6` | Fond `#EEE7F7` (vue Jour), barre violette pleine texte blanc (vue Semaine) | Cercle à moitié plein |
| Terminée | Vert `#1F6B45` | Fond gris `#ECEEF1` | Cercle coché |
| Client absent | Ambre `#8A5A00` | Fond `#FBF0DC` | Cercle avec tiret |
| Interrompue | Rouge `#A3261D` | Fond `#F8E4E2` | Cercle avec deux barres (pause) |

Contrastes vérifiés : chaque couleur de statut dépasse 4.5:1 sur blanc, sur le fond et sur sa propre teinte de créneau.

Règle : un statut est toujours affiché avec son symbole et son texte, jamais avec la couleur seule. L'écran doit rester compréhensible en noir et blanc.

---

## 5. Typographie

- Application : police du système (SF Pro sur iOS, Roboto sur Android). Aucun chargement de police : rapide, hors ligne.
- Maquette Figma : Inter (proche de SF Pro, disponible dans Figma).
- Heures : chiffres à chasse fixe (`tabular-nums`) pour que les colonnes s'alignent.
- Les textes suivent la taille de police réglée dans le téléphone (accessibilité).

| Niveau | Taille / interligne | Graisse | Usage |
|---|---|---|---|
| Nom du client (fiche) | 28 / 32 | Bold | Une fois par fiche |
| Chiffre clé | 36 / 38 | Bold | Anneau de progression |
| Titre de barre | 19 / 24 | Bold | "Mon planning", "Thermia Terrain" |
| Titre de section | 20 / 26 | Bold | "Interventions du jour", "Compte rendu" |
| Corps fort | 16 / 21 | Semibold | Type d'intervention, libellés de ligne |
| Corps | 16 / 22 | Regular | Texte courant (jamais en dessous de 16) |
| Bouton | 17 / 22 | Bold | Bouton principal |
| Légende | 14 / 19 | Regular | Client, adresse, précisions |
| Petite légende | 12 / 16 | Medium | Onglets, heures de la grille, jours de la semaine |

---

## 6. Grille, espacement, ergonomie

- Unité de base : 4 px. Échelle : 4, 8, 12, 16, 20, 24, 32, 48.
- Marges : 20 px dans l'en-tête, 16 px pour les panneaux et listes.
- Cibles tactiles : 48 x 48 px minimum, 8 px entre deux cibles (ENF).
- Bouton principal : pleine largeur, 56 px (52 px dans un panneau), en bas d'écran, accessible au pouce.
- Rayons : 14 px pour les panneaux et boutons principaux, 10 px pour les éléments internes (créneaux, boutons secondaires, sélecteur).
- Profondeur : aucune ombre portée. La hiérarchie passe par le contraste bleu nuit / gris / blanc et le chevauchement.
- Zones sûres gérées systématiquement (haut, bas, encoche).

---

## 7. Structure des écrans

### Écrans principaux (avec barre d'onglets)
1. Barre de statut du téléphone sur fond bleu nuit.
2. Barre de titre : avatar avec initiales à gauche, titre au centre, icône de synchronisation avec badge (nombre d'actions en attente) à droite.
3. Ligne réseau : "Hors ligne" en ambre clair suivi d'une précision (voir 8.10).
4. Contenu propre à l'écran dans l'en-tête (anneau, sélecteur, semaine).
5. Panneau blanc qui chevauche l'en-tête de 32 à 48 px quand une action du moment existe.
6. Listes groupées sur fond gris clair.
7. Barre d'onglets : Accueil, Planning, Synchro (avec badge), Profil.

### Écrans de détail (sans barre d'onglets)
- Retour en haut à gauche (libellé de l'écran précédent), action secondaire en haut à droite.
- Bouton principal fixé en bas, au-dessus de la zone sûre.

---

## 8. Composants

### 8.1 Anneau de progression (Accueil)
- Affiche "x/y traitées" pour la journée. Traitée = Terminée, Client absent ou Interrompue.
- À droite : date du jour, nombre en cours, nombre à venir, fin prévue.
- Ce sont les données réelles du technicien, jamais une statistique décorative.

### 8.2 Panneau "En cours" (Accueil)
- Statut et heure d'arrivée en flamme, nom du client, type d'intervention, heure prévue à droite.
- Bouton principal "Reprendre l'intervention".
- Sans intervention en cours : prochaine intervention et bouton "Je pars" (US04).

### 8.3 Ligne d'intervention (listes)
- Trois colonnes : heure (50 px, encre secondaire), type + client et adresse courte (US02), statut à droite avec son symbole et son texte (ENF09).
- Toute la ligne est cliquable, hauteur 58 px minimum.
- Textes courts pour éviter les retours à la ligne ("Panne PAC", "Mise en service clim").
- Interrompue : le sous-statut est affiché sous le client ("Pièce manquante").
- Intervention terminée et synchronisée : ses données sont supprimées du téléphone (RG31, ENF27). Il ne reste qu'une ligne minimale (heure, client, statut) jusqu'à la fin de la journée, sans fiche ouvrable (à confirmer en équipe).
- Liste vide : "Aucune intervention aujourd'hui" et bouton "Actualiser" (US02).

### 8.4 Sélecteur Jour / Semaine / Liste
Fond bleu nuit clair, option active sur fond blanc texte bleu nuit, hauteur 48 px.

### 8.5 Bandeau de la semaine
- Lundi à dimanche, jour sélectionné dans un cercle flamme.
- Point flamme clair sous les jours qui ont au moins une intervention.

### 8.6 Vue Jour
- Grille horaire, une heure = 78 px, libellés d'heure à gauche.
- Créneaux colorés selon le statut (tableau section 4). Première ligne : horaire à gauche, statut à droite. Puis type, puis client et adresse.
- Créneau de moins d'une heure : l'adresse est masquée, le statut reste toujours visible.
- Ligne rouge de l'heure actuelle, avec un point dans la marge.

### 8.7 Vue Semaine
- Sept colonnes, une par jour, interventions empilées par heure.
- Chantier en cours : barre violette pleine, texte blanc, qui s'étale sans interruption sur tous les jours où le chantier est planifié, du premier au dernier jour prévu.
- Le libellé ("Installation PAC, M. Faure, jour 2 sur 3") est écrit au début de la barre. Si le chantier commence avant la semaine affichée ou se termine après, la barre touche le bord et le libellé est répété au début de la semaine.
- Les autres interventions de ces jours s'affichent sous la barre.
- Par manque de place, les créneaux de la vue Semaine n'affichent que la couleur du statut. Le libellé complet est dans la vue Jour.
- Jours passés : vides et grisés, avec la mention "Non conservé sur le téléphone" (RG31).
- Attention : aucune user story ne couvre aujourd'hui les jours suivants (US02 = journée). Si la vue Semaine est gardée, il faudra une user story (Could) et charger ces jours pour le hors ligne.

### 8.8 Fiche intervention
- En-tête : retour "Planning", action "Interrompre" à droite (seulement aux statuts Sur place et Chantier en cours), type et horaire, nom du client, adresse, ligne réseau.
- Frise de statut : Planifiée, En route, Sur place, Terminée. Étape passée = disque flamme clair coché, étape actuelle = anneau flamme clair avec point et libellé en gras, étape à venir = cercle `#8792A8`.
- Variantes de la frise :
  - Chantier en cours remplace "Sur place", en violet, avec "Jour 2 sur 3" sous le libellé.
  - Client absent ou Interrompue remplace "Terminée", avec son symbole, sa couleur et le sous-statut éventuel.
- Panneau chevauchant : boutons secondaires "Appeler" et "Itinéraire" (US15, RG29), désactivés si le numéro ou l'adresse manque.
- Bloc "Motif" : motif de l'intervention et équipement concerné.
- Bloc "Consignes d'accès" : digicode, étage, interlocuteur sur place (US03).
- La fiche ne montre que les actions possibles pour le statut actuel (US03) : "Je pars" (Planifiée), "Je suis arrivé" (Planifiée ou En route), compte rendu (Sur place ou Chantier en cours).
- Compte rendu guidé : Diagnostic, Relevés, Pièces utilisées, Photos, Récapitulatif et clôture. Compteur "3 sur 5" à droite du titre. Le contenu exact du formulaire (cases et listes de choix, RG14) reste à définir : Diagnostic et Relevés sont des hypothèses de l'équipe.
  - États d'une étape : faite (disque vert coché + valeur saisie), en cours (anneau flamme + ce qui manque, en ambre), à faire (cercle gris).
  - Chaque saisie est enregistrée automatiquement et le confirme à l'écran : "Enregistré à 11:42" sous le titre de l'étape (US07, ENF10).
  - Technicien non responsable (RG14) : compte rendu en lecture seule avec la mention "Rempli par le technicien responsable".
- Récapitulatif (RG30) : toujours accessible. Tant qu'un élément obligatoire manque, le bouton "Clôturer" est désactivé et l'élément manquant est signalé avec un lien direct vers son écran (US11, RG20).
- Photos : 2 minimum attendues (RG17). Bloquant ou non pour la clôture : à confirmer en équipe.
- Bouton principal : "Continuer : nom de l'étape suivante". Sur le récapitulatif : "Clôturer" (US11).
- Dictée (US21, Could) : icône micro dans les champs de texte libre, masquée si la dictée n'est pas disponible hors ligne.

### 8.9 Client absent et Interrompue
- Client absent (RG11) : bouton secondaire au statut Sur place. Désactivé avant les 15 minutes, avec le temps restant : "Disponible dans 8 min" (US06). Motif obligatoire, photo facultative.
- Interrompre (RG32) : feuille qui monte du bas de l'écran.
  - Titre "Pourquoi interrompre ?".
  - Trois choix obligatoires, en grandes lignes de 56 px : Temps insuffisant, Pièce manquante, Problème technique.
  - Bouton rouge plein "Confirmer l'interruption", actif seulement quand un choix est fait. Lien "Annuler" en dessous.
  - Après validation : statut "Interrompue" + sous-statut, affiché partout ("Interrompue : pièce manquante"). Le planificateur replanifie.

### 8.10 Réseau et synchronisation
Le technicien doit toujours savoir où en sont ses données. Ce bandeau est visible, pas discret.
- Hors ligne : "Hors ligne : vos données sont enregistrées sur le téléphone" (texte de US12) ou "Hors ligne : 2 actions à synchroniser".
- "Synchronisation en cours" (US13), puis "Tout est synchronisé" (disparaît après quelques secondes).
- Échec : message clair et action "Réessayer".
- Écran Synchro (US14, RG25) : chaque élément avec l'un des 4 états "En attente", "En cours", "Envoyé", "En erreur", chacun avec symbole et texte.
- Badge flamme sur l'icône de synchronisation et sur l'onglet Synchro : nombre d'actions en attente.
- Chaque action de la file porte son identifiant unique (RG24).

### 8.11 Boutons
- Principal : fond flamme, texte blanc gras, icône à gauche du texte (ENF10). Un seul par écran.
- Secondaire : fond blanc, contour `#767F88` 1.5 px, texte bleu nuit et icône, 48 px minimum.
- Les boutons d'action ont toujours une icône et un texte (ENF10, aide Alain). Les liens n'ont pas d'icône.
- Destructif ou irréversible (interrompre, clôturer) : toujours une confirmation. Le rouge plein n'apparaît que dans la confirmation.
- Lien : texte souligné (bleu sur fond clair, blanc sur bleu nuit).
- Retour tactile : opacité à 70 % au toucher.

### 8.12 Champs de saisie
Étiquette toujours visible au-dessus du champ. Fond blanc, contour `#767F88`. Erreur : texte explicite sous le champ, en plus de la couleur rouge.

### 8.13 États à prévoir pour chaque écran
Vide (message utile + action suivante), chargement (squelette gris sobre), erreur (cause + action), hors ligne (voir 8.10).

### 8.14 Icônes
- Une seule famille : trait de 1.8 à 2 px, 24 px (16 px pour les symboles de statut), coins arrondis.
- Uniquement quand elles portent un sens : onglets, statuts, boutons d'action, synchronisation.

---

## 9. Mouvement

- Uniquement fonctionnel : transitions d'écran natives, feuille qui monte, retour tactile, apparition du bandeau réseau.
- Durée 150 à 250 ms. Respect du réglage "réduire les animations" du téléphone.

---

## 10. Interdits (NO AI SLOP)

- Grilles de cartes identiques avec ombres portées. On utilise des listes groupées.
- Bordures latérales colorées, dégradés, lueurs, fonds décoratifs.
- Pilules en majuscules au-dessus des titres, métadonnées `A · B · C` systématiques.
- Icônes décoratives dans les titres ou les liens. Les boutons d'action, eux, ont une icône (ENF10).
- Statistiques ou graphiques sans utilité pour le technicien, chiffres inventés.
- Textes génériques ("Bienvenue sur votre espace"). On écrit comme un collègue de terrain : court, concret, verbe d'action.
- Illustrations génériques de personnages ou de formes abstraites.
- Fonctions hors périmètre copiées d'autres applications (création de client, devis, facture, dispatch, carte).

Test final de chaque écran : "Si je retire cet élément, l'écran perd-il une fonction ?" Si non, on le retire.

---

## 11. Ton des textes

- Vouvoiement neutre ou impératif court.
- Boutons : verbe d'action. Libellés repris des user stories : "Je pars", "Je suis arrivé", "Client absent", "Clôturer", "Appeler", "Itinéraire", "Actualiser". Autres : "Reprendre l'intervention", "Continuer : photos".
- Messages d'erreur : ce qui s'est passé, puis ce que l'on fait ensuite.
- Heures au format 24 h ("11:30"), dates en toutes lettres ("Jeudi 10 décembre").
- Aucun jargon informatique visible ("synchroniser" accepté ; "requête", "payload", "idempotence" jamais). Le jargon métier courant est accepté (PAC, clim).

---

## 12. Écrans de la maquette

| N° | Écran | User stories et règles |
|---|---|---|
| 1 | Connexion | US01, US17 |
| 2 | Accueil (journée) | US02 |
| 3 | Planning : vues Jour, Semaine, Liste | US02, US19, RG13 |
| 4 | Fiche intervention avant départ ("Je pars") | US03, US04, US15 |
| 5 | Fiche en route ("Je suis arrivé") | US05 |
| 6 | Intervention sur place et compte rendu guidé | US07 |
| 7 | Pièces utilisées (catalogue) | US08 |
| 8 | Photos (2 minimum, 50 maximum, consigne "pas de personnes ni d'objets personnels") | US09, RG17, ENF20 |
| 9 | Signature (facultative) | US10 |
| 10 | Récapitulatif et clôture | US11 |
| 11 | Client absent | US06, RG11 |
| 12 | Interrompre (feuille + sous-statut) | RG32, user story à créer |
| 13 | Chantier en cours (fiche "Jour 2 sur 3") | US19, RG13 |
| 14 | Synchronisation (file d'attente) | US12, US13, US14 |
| 15 | Profil (déconnexion bloquée tant que des actions attendent la synchronisation) | US17, ENF14, ENF19 |
| - | États transverses : vide, chargement, erreur, hors ligne | ENF |

---

## 13. Conventions de code

### Architecture et hors ligne (RG24)
- Séparer la couche interface, la couche état et cache local, et le client HTTP vers `json-server`.
- Toute mutation (`POST`, `PATCH`) créée hors ligne est enregistrée localement avec un `actionId` unique, un horodatage et un état (`pending`, `sending`, `synced`, `failed`), qui correspondent aux 4 états de RG25 (en attente, en cours, envoyé, en erreur). Au retour du réseau, la file est dépilée dans l'ordre, et toute action déjà traitée est ignorée grâce à son `actionId`.
- Les couleurs, tailles et espacements de ce document sont centralisés dans un seul fichier de thème, jamais écrits en dur dans les écrans.
- Le code, les journaux et les messages de commit ne contiennent aucun emoji.

### Avant chaque livraison
1. Vérifier la conformité avec les endpoints définis (`GET`, `POST`, `PATCH` sur `db.json`).
2. Vérifier l'absence de doublon en cas de double envoi ou de perte de réseau (RG24).
3. Contrôler chaque écran : zones sûres, contraste, taille des cibles, texte lisible à la taille système agrandie, statut lisible sans la couleur, test du "si je retire cet élément".
