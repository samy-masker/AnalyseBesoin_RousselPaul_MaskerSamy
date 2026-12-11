```mermaid
flowchart TD
    Start([Début de journée]) --> Login[Connexion du technicien]
    Login --> List[Consulter la liste du jour]
    List --> Open[Ouvrir la fiche d'une intervention]
    Open --> Depart{Signaler le départ}
    Depart --> API1[PUT statut EN_ROUTE]
    API1 --> Move[Se rendre sur place]
    Move --> Arrive{Signaler l'arrivée}
    Arrive --> API2[PUT statut SUR_PLACE / CHANTIER_EN_COURS]
    API2 --> Present{Client présent ?}
    Present -->|Non| Wait[Attendre 15 min après l'heure prévue]
    Wait --> Absent{Déclarer CLIENT_ABSENT + motif}
    Absent --> API3[PUT statut CLIENT_ABSENT]
    API3 --> Alert[Planificateur alerté — simulé]
    Alert --> FinKO([Fin — replanification par planificateur])

    Present -->|Oui| Multi{Chantier multi-jours ?}
    Multi -->|Oui| Chantier[Statut CHANTIER_EN_COURS]
    Multi -->|Non| SurPlace[Statut SUR_PLACE]
    Chantier --> CR[Rédiger le compte rendu]
    SurPlace --> CR
    CR --> Pieces[Saisir les pièces utilisées]
    Pieces --> Photos[Prendre photos avant / après]
    Photos --> Incident{Incident ?}
    Incident -->|Oui| Stop[Déclarer INTERROMPUE + sous-statut]
    Stop --> QStop{Réseau ?}
    QStop -->|En ligne| APIStop[PUT statut INTERROMPUE]
    QStop -->|Hors ligne| QueueStop[Empiler action]
    APIStop --> FinInter([Fin — replanification])
    QueueStop --> FinInter

    Incident -->|Non| Sign{Signature activée ?}
    Sign -->|Oui| SignUI[Signature client]
    Sign -->|Non| Recap[Récapitulatif]
    SignUI --> Recap
    Recap --> Close[Clôturer]
    Close --> Check{Éléments obligatoires OK ?}
    Check -->|Non| Fix[Corriger — retour au formulaire]
    Fix --> CR
    Check -->|Oui| Online{Réseau ?}
    Online -->|En ligne| APIEnd[PUT statut TERMINEE + envoi CR, photos, signature]
    Online -->|Hors ligne| QueueEnd[Empiler toutes les actions]
    APIEnd --> Purge[Purge locale après confirmation]
    QueueEnd --> Sync[Sync auto au retour réseau]
    Sync --> Purge
    Purge --> Fin([Fin d'intervention])
```

**Détails :**
- Les branches **« Client absent »** (RG11/RG12) et **« Hors ligne »** (RG22/RG23) demandées par la consigne sont bien présentes. 
- La branche `Interrompue` (RG32) est ajoutée car issue de l'entretien.