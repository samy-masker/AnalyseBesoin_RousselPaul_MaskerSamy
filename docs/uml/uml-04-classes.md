```mermaid
classDiagram
    class Technicien {
        +id: string
        +nom: string
        +prenom: string
        +identifiant: string
        +motDePasseHash: string
        +token: string
        +seConnecter()
    }
    class Intervention {
        +id: string
        +statut: Statut
        +sousStatut: SousStatut
        +dateHeurePrevue: Date
        +dureePrevue: number
        +heureDepart: Date
        +heureArrivee: Date
        +heureCloture: Date
        +multiJour: boolean
        +changerStatut(nouveau: Statut)
        +estModifiable(): boolean
    }
    class Client {
        +id: string
        +nom: string
        +telephone: string
    }
    class Adresse {
        +rue: string
        +complement: string
        +codePostal: string
        +ville: string
    }
    class CompteRendu {
        +id: string
        +contenu: string
        +dateModification: Date
    }
    class Piece {
        +id: string
        +reference: string
        +libelle: string
        +unite: string
    }
    class PieceUtilisee {
        +id: string
        +quantite: number
    }
    class Photo {
        +id: string
        +uri: string
        +type: TypePhoto
        +horodatage: Date
    }
    class Signature {
        +id: string
        +imageBase64: string
        +nomSignataire: string
        +horodatage: Date
    }
    class ActionEnAttente {
        +id: string
        +typeAction: string
        +payload: json
        +etat: EtatAction
        +horodatage: Date
        +tentatives: int
    }
    class Statut {
        <<enumeration>>
        PLANIFIEE
        EN_ROUTE
        SUR_PLACE
        TERMINEE
        CLIENT_ABSENT
        INTERROMPUE
        CHANTIER_EN_COURS
    }
    class SousStatut {
        <<enumeration>>
        TEMPS_INSUFFISANT
        PIECE_MANQUANTE
        PROBLEME_TECHNIQUE
    }
    class TypePhoto {
        <<enumeration>>
        AVANT
        APRES
    }
    class EtatAction {
        <<enumeration>>
        EN_ATTENTE
        EN_COURS
        ENVOYE
        ERREUR
    }

    Technicien "1..*" -- "*" Intervention : estAffecte
    Intervention "1" -- "1" Client : concerne
    Client "1" -- "1" Adresse : habite
    Intervention "1" -- "0..1" CompteRendu : contient
    Intervention "1" -- "*" PieceUtilisee : utilise
    PieceUtilisee "*" -- "1" Piece : référence
    Intervention "1" -- "0..50" Photo : illustre
    Intervention "1" -- "0..1" Signature : signePar
    Intervention "1" -- "*" ActionEnAttente : génère
    Intervention ..> Statut
    Intervention ..> SousStatut
    Photo ..> TypePhoto
    ActionEnAttente ..> EtatAction
```

**Détails :**
- `Technicien "*" -- "*" Intervention` : RG03 autorise plusieurs techniciens par intervention.
- `Intervention "1" -- "0..50" Photo` : borne issue de RG17 (2 à 50, mais 0 tant qu'on est avant « Sur place »).
- `Intervention "0..1" Signature` : facultative (RG18), une seule par intervention.
- `Client -- Adresse` en `1 -- 1` : une intervention a une seule adresse, un client en a une principale. Évolution possible si multi-sites plus tard (héritage `AdresseIntervention`).
- `ActionEnAttente` est **technique** (file de sync) : à documenter comme telle, elle correspond aux états RG25/ENF04 et n'est pas une entité métier « client ».