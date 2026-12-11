```mermaid
stateDiagram-v2
    [*] --> PLANIFIEE : créée par le planificateur (RG01, RG02)

    PLANIFIEE --> EN_ROUTE : signaler départ (RG06)
    PLANIFIEE --> SUR_PLACE : arrivée directe (RG07)
    PLANIFIEE --> CHANTIER_EN_COURS : arrivée chantier multi-jours (RG13)

    EN_ROUTE --> SUR_PLACE : signaler arrivée (RG07)
    EN_ROUTE --> CHANTIER_EN_COURS : arrivée chantier multi-jours (RG13)

    SUR_PLACE --> TERMINEE : clôturer avec CR rempli (RG20)
    SUR_PLACE --> CLIENT_ABSENT : 15 min après heure prévue + motif (RG11)
    SUR_PLACE --> INTERROMPUE : arrêt non prévu + sous-statut (RG32)

    CHANTIER_EN_COURS --> TERMINEE : clôturer avec CR rempli (RG20)
    CHANTIER_EN_COURS --> INTERROMPUE : arrêt non prévu + sous-statut (RG32)

    TERMINEE --> [*] : non modifiable (RG10)
    CLIENT_ABSENT --> [*] : non modifiable (RG12)
    INTERROMPUE --> [*] : replanifié par le planificateur (RG32)

    note right of INTERROMPUE
        sous-statut obligatoire :
        TEMPS_INSUFFISANT,
        PIECE_MANQUANTE,
        PROBLEME_TECHNIQUE
    end note

    note right of TERMINEE
        heureCloture enregistrée (RG09)
        purge locale après sync (RG31)
    end note
```

**Détails :**
- Toutes les transitions non listées sont **refusées** au technicien (tableau RG « Transitions autorisées »).
- La transition `PLANIFIEE → CHANTIER_EN_COURS` est marquée *« proposition à confirmer »* dans les RG, à valider en revue client.
- `CLIENT_ABSENT` et `INTERROMPUE` sont des états **terminaux côté technicien** : la suite est prise par le planificateur (back-office simulé), hors de l'app mobile.