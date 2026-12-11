```mermaid
flowchart LR
    Tech([Technicien])
    Plan([Planificateur])
    Client([Client])
    Notif([Système de notification])

    subgraph APP["Thermia Terrain — Application mobile (périmètre MVP)"]
        UC01(UC01 Se connecter)
        UC02(UC02 Consulter les interventions du jour)
        UC03(UC03 Consulter la fiche d'une intervention)
        UC04(UC04 Signaler le départ — En route)
        UC05(UC05 Signaler l'arrivée — Sur place)
        UC06(UC06 Déclarer un client absent)
        UC07(UC07 Gérer un chantier multi-jours)
        UC08(UC08 Interrompre l'intervention)
        UC09(UC09 Rédiger le compte rendu)
        UC10(UC10 Saisir les pièces utilisées)
        UC11(UC11 Prendre des photos)
        UC12(UC12 Faire signer le client)
        UC13(UC13 Clôturer l'intervention)
        UC14(UC14 Vérifier les éléments obligatoires)
        UC15(UC15 Travailler hors ligne)
        UC16(UC16 Synchroniser les données)
        UC17(UC17 Suivre la file de synchronisation)
        UC18(UC18 Appeler le client / Lancer l'itinéraire)
    end

    subgraph SIM["Hors app mobile (back-office simulé / externe)"]
        UC19(UC19 Créer et affecter une intervention)
        UC20(UC20 Suivre l'avancement des interventions)
        UC21(UC21 Prévenir le client par SMS)
    end

    Tech --> UC01
    Tech --> UC02
    Tech --> UC03
    Tech --> UC04
    Tech --> UC05
    Tech --> UC06
    Tech --> UC07
    Tech --> UC08
    Tech --> UC09
    Tech --> UC10
    Tech --> UC11
    Tech --> UC12
    Tech --> UC13
    Tech --> UC15
    Tech --> UC16
    Tech --> UC17
    Tech --> UC18

    Plan --> UC19
    Plan --> UC20
    Client --> UC12
    Client --> UC21
    Notif --> UC21

    UC02 -. include .-> UC15
    UC03 -. include .-> UC15
    UC04 -. include .-> UC15
    UC05 -. include .-> UC15
    UC09 -. include .-> UC15
    UC16 -. include .-> UC15

    UC13 -. include .-> UC14
    UC13 -. include .-> UC16

    UC06 -. extend .-> UC05
    UC07 -. extend .-> UC05
    UC08 -. extend .-> UC13
    UC12 -. extend .-> UC13
    UC16 -. extend .-> UC15

    classDef horsScope fill:#f2f2f2,stroke:#999,stroke-dasharray: 4 4,color:#555
    class UC19,UC20,UC21 horsScope
```

**Justification des `include` / `extend` :**

| Relation | Type | Justification |
|---|---|---|
| `UC13 → UC14` | include | La clôture exige systématiquement la vérification des éléments obligatoires (RG20). Le comportement est toujours exécuté, jamais optionnel. |
| `UC13 → UC16` | include | Une clôture produit des actions à envoyer ; la synchronisation est déclenchée dans tous les cas (RG23). |
| `UC02, UC03, UC04, UC05, UC09, UC16 → UC15` | include | Le mode hors ligne traverse tout le parcours (ENF01, RG22) : toute action terrain doit fonctionner sans réseau, ce n'est pas une option. |
| `UC06 → UC05` | extend | La déclaration d'un client absent n'arrive que dans le cas particulier où, après l'arrivée, le client ne répond pas (RG11) : c'est une variante du cas nominal « arrivée sur place ». |
| `UC07 → UC05` | extend | Le passage en « Chantier en cours » est une variante de l'arrivée, réservée aux interventions multi-jours (RG13). |
| `UC08 → UC13` | extend | L'interruption n'a lieu qu'en cas d'incident et remplace la clôture classique (RG32). |
| `UC12 → UC13` | extend | La signature est facultative en V1 (RG18, US10 en Could) : elle étend la clôture sans être obligatoire. |
| `UC16 → UC15` | extend | La synchronisation n'existe que parce que le mode hors ligne a produit des actions en attente ; elle ne se déclenche que dans ce contexte. |

**Détails :**
- Les UC19/UC20/UC21 sont grisés : ils correspondent au back-office du planificateur et au SMS externe, **hors périmètre de dev** (simulés).