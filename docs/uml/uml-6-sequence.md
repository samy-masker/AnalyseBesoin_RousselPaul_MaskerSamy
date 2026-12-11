```mermaid
sequenceDiagram
    autonumber
    actor T as Technicien
    participant UI as App (UI)
    participant SL as Stockage local
    participant NET as Connectivité
    participant API as API json-server
    participant P as Planificateur (simulé)

    Note over T,NET: Phase 1 — Clôture hors ligne (mode avion)
    T->>UI: Appuie sur "Clôturer"
    UI->>SL: Lire CR + pièces + photos + signature
    SL-->>UI: Données
    UI->>UI: Vérifier éléments obligatoires (RG20)
    alt Compte rendu manquant
        UI-->>T: Blocage + "compte rendu obligatoire" (RG20)
    else Éléments OK
        UI->>SL: Enregistrer statut = TERMINEE (RG21)
        UI->>SL: Enregistrer heureCloture (RG09)
        UI->>SL: Empiler actions dans la file (RG22)
        Note right of SL: File ordonnée :<br/>STATUT, CR, PIECES,<br/>PHOTOS, SIGNATURE
        SL-->>UI: File OK
        UI-->>T: Bandeau "En attente de synchronisation" (ENF04)
    end

    Note over T,NET: Phase 2 — Retour du réseau, plusieurs heures plus tard
    NET->>UI: Événement "réseau disponible"
    UI->>SL: Lire actions en file (ordre chronologique, RG23)
    SL-->>UI: Liste d'actions EN_ATTENTE

    loop Pour chaque action de la file
        UI->>SL: Marquer action EN_COURS
        UI->>API: Envoyer action (PUT/POST)
        alt Succès 2xx
            API-->>UI: 200 OK
            UI->>SL: Marquer action ENVOYEE
        else Erreur 5xx / timeout
            API-->>UI: Erreur
            UI->>SL: Marquer action ERREUR (RG25)
            Note right of UI: retry auto au prochain<br/>événement réseau
        end
    end

    UI->>API: GET intervention (vérification réception)
    API-->>UI: Confirmation
    UI->>SL: Purger données locales de l'intervention (RG31, ENF27)
    UI->>API: PUT statut TERMINEE final
    API-->>P: Notification de clôture (simulée, RG27)
    UI-->>T: Bandeau "Synchronisé" (ENF04)
```

**Détails :**
- L'idempotence côté API (`id` d'action envoyé en en-tête) garantit RG24 (« pas de doublon même après coupure »).
- En cas de conflit (action planificateur postérieure — RG26/ENF05), le serveur rejette l'écrasement ; le technicien verra l'erreur dans l'écran de file (UC17).
- La purge locale n'a lieu **qu'après** confirmation serveur (RG31) : si le GET de vérification échoue, les données restent sur le téléphone.