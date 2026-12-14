// ============================================================
// BADGE DE STATUT : affiche le statut d'une intervention avec son symbole ET son texte.
// Règle d'accessibilité : jamais la couleur seule (l'écran doit rester lisible en noir et blanc).
// Les couleurs, textes et symboles viennent de src/theme (objet "statuts").
// ============================================================
import { StyleSheet, Text, View } from 'react-native'; // View = boîte (comme une <div> en HTML)
import { Ionicons } from '@expo/vector-icons';
import { couleurs, espace, statuts, typo } from '../theme';
import type { StatutCle } from '../theme'; // "import type" : on importe seulement un type

type Props = {
  statut: StatutCle;  // ex. 'SUR_PLACE'
  surFonce?: boolean; // true = le badge est posé sur un fond orange : texte et symbole en blanc
};

export function BadgeStatut({ statut, surFonce = false }: Props) {
  // statuts[statut] : on cherche dans la liste du thème l'entrée qui correspond au statut.
  const config = statuts[statut];
  // Orange sur orange serait illisible : sur fond foncé on passe en blanc.
  const couleur = surFonce ? couleurs.surface : config.couleur;
  return (
    // accessibilityLabel avec `...${...}...` : les accents graves permettent d'insérer une valeur dans un texte
    <View style={styles.conteneur} accessible accessibilityLabel={`Statut : ${config.libelle}`}>
      <Ionicons
        // Le thème stocke le nom de l'icône comme un simple texte ; "as ..." précise à TypeScript
        // que ce texte est bien un nom d'icône valide.
        name={config.symbole as keyof typeof Ionicons.glyphMap}
        size={18}
        color={couleur}
      />
      {/* style={[a, b]} : on combine un style fixe (a) et la couleur (b) */}
      <Text style={[styles.texte, { color: couleur }]}>{config.libelle}</Text>
    </View>
  );
}

// STYLES (rappels : voir BoutonPrincipal)
const styles = StyleSheet.create({
  conteneur: { flexDirection: 'row', alignItems: 'center', gap: espace.xs },
  texte: { ...typo.legende, fontWeight: '600' },
});
