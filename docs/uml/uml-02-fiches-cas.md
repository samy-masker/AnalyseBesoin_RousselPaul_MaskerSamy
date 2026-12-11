### Fiche 1 — UC13 « Clôturer une intervention »

| Rubrique | Contenu |
|---|---|
| **Identifiant** | UC13 |
| **Acteur principal** | Technicien |
| **Acteurs secondaires** | Client (signature, optionnel — UC12), Planificateur (notifié en fin de clôture, simulé — RG27) |
| **Préconditions** | Technicien authentifié et affecté à l'intervention ; intervention au statut `Sur place` ou `Chantier en cours` |
| **Postconditions (succès)** | Intervention au statut `Terminée` ; heure de clôture enregistrée (RG09) ; intervention non modifiable par le technicien (RG10) ; actions de clôture empilées dans la file de synchronisation (RG23) |
| **Postconditions (échec)** | Statut inchangé ; élément manquant signalé à l'écran ; aucune donnée perdue (ENF02) |
| **Règles liées** | RG09, RG10, RG14, RG17, RG18, RG20, RG21, RG30 |

**Scénario nominal :**
1. Le technicien ouvre une intervention au statut `Sur place` (ou `Chantier en cours`).
2. Le technicien appuie sur « Clôturer ».
3. Le système affiche le **récapitulatif** (compte rendu, pièces, photos) — RG30.
4. Le système vérifie les éléments obligatoires (include UC14) : compte rendu non vide, photos dans les bornes (2 à 50, RG17), signature si activée (RG18).
5. Le système enregistre localement le statut `Terminée` et l'horodatage.
6. Le système déclenche la synchronisation (include UC16) — en ligne ou mise en file.
7. Le système affiche la confirmation visuelle « Intervention clôturée ».

**Scénarios alternatifs :**
- **A1 — Compte rendu manquant** : à l'étape 4, le système bloque, met en évidence le champ compte rendu et affiche « Le compte rendu est obligatoire pour clôturer » (RG20). Retour à l'étape 2.
- **A2 — Signature activée et absente** : à l'étape 4, si la signature est requise, blocage ; sinon la clôture se poursuit (RG18, US10 en Could).
- **A3 — Hors ligne** : à l'étape 6, sans réseau, les actions sont mises en file locale (UC16, RG22/RG23) ; le statut local passe à `Terminée` et un bandeau « En attente de synchronisation » s'affiche (ENF04).
- **A4 — Photos hors bornes** : si moins de 2 photos, le système avertit mais n'empêche pas la clôture en V1 (US09 en Should) ; si plus de 50, refus d'ajout.

**Exceptions :**
- **E1 — Erreur de stockage local** : message « Enregistrement impossible, réessayez » ; statut inchangé (ENF02).
- **E2 — Intervention déjà terminée** : le bouton est désactivé (RG10).

---

### Fiche 2 — UC16 « Synchroniser les données »

| Rubrique | Contenu |
|---|---|
| **Identifiant** | UC16 |
| **Acteur principal** | Système (déclenchement automatique au retour du réseau), Technicien (peut consulter la file via UC17) |
| **Acteur secondaire** | API factice json-server |
| **Préconditions** | Au moins une action en attente dans la file locale ; réseau disponible |
| **Postconditions (succès)** | Toutes les actions envoyées une seule fois (RG24) ; états passés à `ENVOYE` ; données locales purgées après confirmation serveur (RG31) ; planificateur notifié (simulé — RG27) |
| **Postconditions (échec)** | Actions conservées localement avec état `ERREUR` ; possibilité de reprise automatique (RG25) |
| **Règles liées** | RG05, RG23, RG24, RG25, RG26, RG31 ; ENF03, ENF04, ENF05 |

**Scénario nominal :**
1. Le gestionnaire de connectivité détecte le retour du réseau.
2. Le système lit la file locale dans l'ordre chronologique (RG23).
3. Pour chaque action (statut, compte rendu, pièces, photos, signature) :
   - envoi vers l'API ;
   - sur 2xx : état local `ENVOYE` ;
   - passage à l'action suivante.
4. Le système vérifie la réception côté serveur (GET intervention).
5. Une fois toutes les actions confirmées, le système purge les données locales de l'intervention (RG31, ENF27).
6. Le bandeau « Synchronisé » s'affiche (ENF04).

**Scénarios alternatifs :**
- **A1 — Coupure pendant l'envoi** : l'action en cours reste `EN_COURS` puis repasse `EN_ATTENTE` au prochain déclenchement ; idempotence garantie par un identifiant d'action (RG24).
- **A2 — Erreur serveur (5xx)** : action marquée `ERREUR`, l'écran de file (UC17) permet de visualiser ; retry automatique au prochain événement réseau (RG25).
- **A3 — Conflit avec le planificateur** : si l'intervention a été modifiée côté serveur après passage en `Sur place` (RG26, ENF05), le serveur refuse la modification concurrente ; les données du technicien ne sont pas écrasées (ENF05). Décision de résolution consignée en commentaire de PR.

**Exceptions :**
- **E1 — Aucune action en file** : rien à faire, aucun bandeau.
- **E2 — Session expirée** : écran de connexion, données locales conservées (ENF14), reprise après réauthentification.