// ============================================================
// COMPTE RENDU : les champs du formulaire et leur conversion en texte.
//
// POURQUOI CE FICHIER ?
// Le service de Paul (enregistrerCompteRendu) accepte UN SEUL texte : "contenu".
// Mais le client veut un formulaire structuré (Diagnostic, Relevés, Travaux réalisés).
// Solution : on range les 3 champs dans un objet, puis on le transforme en texte JSON
// (un format de texte qui décrit un objet, par exemple {"diagnostic":"Sonde HS"}).
// À la lecture, on refait l'opération inverse.
// Aucun fichier de Paul n'est modifié : son service reçoit simplement un texte.
// ============================================================

// Les 3 champs texte du compte rendu, dans l'ordre d'affichage (maquettes 03 et 10).
// "as const" : TypeScript retient les valeurs exactes ('diagnostic', pas "un texte quelconque").
export const CHAMPS = [
  { cle: 'diagnostic', libelle: 'Diagnostic', aide: 'Quel est le problème constaté ?' },
  { cle: 'releves', libelle: 'Relevés', aide: 'Mesures, pression, températures...' },
  { cle: 'travaux', libelle: 'Travaux réalisés', aide: "Qu'avez-vous fait sur place ?" },
] as const;

// CleChamp = 'diagnostic' | 'releves' | 'travaux' (calculé à partir de la liste ci-dessus).
export type CleChamp = (typeof CHAMPS)[number]['cle'];

// Un objet qui contient un texte pour chaque champ.
// Record<CleChamp, string> : "pour chaque clé de CleChamp, un texte".
export type ChampsCompteRendu = Record<CleChamp, string>;

// Un compte rendu vide : tous les champs sont des textes vides.
export function champsVides(): ChampsCompteRendu {
  return { diagnostic: '', releves: '', travaux: '' };
}

// Texte enregistré -> champs du formulaire.
// "contenu?: string | null" : le texte peut être absent (pas encore de compte rendu).
export function lireChamps(contenu?: string | null): ChampsCompteRendu {
  const champs = champsVides();
  if (!contenu) return champs;
  try {
    // JSON.parse transforme le texte JSON en objet. Il plante si ce n'est pas du JSON.
    const brut: unknown = JSON.parse(contenu);
    if (typeof brut === 'object' && brut !== null) {
      const objet = brut as Record<string, unknown>;
      for (const champ of CHAMPS) {
        const valeur = objet[champ.cle];
        if (typeof valeur === 'string') champs[champ.cle] = valeur;
      }
      return champs;
    }
  } catch {
    // Ce n'est pas du JSON : on passe à la suite.
  }
  // Texte libre (par exemple les données de démonstration de Paul) : on le met dans "Travaux réalisés".
  champs.travaux = contenu;
  return champs;
}

// Champs du formulaire -> texte à envoyer au service de Paul.
// Si tout est vide, on envoie un texte vide : ainsi la règle de Paul
// "la clôture exige un compte rendu" (RG20) considère qu'il manque.
export function versTexte(champs: ChampsCompteRendu): string {
  const toutVide = CHAMPS.every((champ) => champs[champ.cle].trim() === '');
  return toutVide ? '' : JSON.stringify(champs);
}

// Un champ est "rempli" s'il contient autre chose que des espaces.
export function estRempli(champs: ChampsCompteRendu, cle: CleChamp): boolean {
  return champs[cle].trim() !== '';
}

// Combien de champs sont remplis ? (pour afficher "2 sur 3")
export function nbRemplis(champs: ChampsCompteRendu): number {
  return CHAMPS.filter((champ) => estRempli(champs, champ.cle)).length;
}
