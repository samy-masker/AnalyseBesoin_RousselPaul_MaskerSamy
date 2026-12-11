// BADGE DE STATUT : affiche le statut d'une intervention avec son symbole ET son texte.
// Règle d'accessibilité : jamais la couleur seule (l'écran doit rester lisible en noir et blanc).
// Les couleurs, textes et symboles viennent de src/theme (objet "statuts").
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { espace, statuts, typo } from '../theme';
import type { StatutCle } from '../theme';

type Props = {
  statut: StatutCle; // ex. 'SUR_PLACE'
};

export function BadgeStatut({ statut }: Props) {
  const config = statuts[statut]; // on retrouve libellé, couleur et symbole du statut
  return (
    <View style={styles.conteneur} accessible accessibilityLabel={`Statut : ${config.libelle}`}>
      <Ionicons
        // les noms d'icônes sont stockés en texte dans le thème : on précise leur type
        name={config.symbole as keyof typeof Ionicons.glyphMap}
        size={18}
        color={config.couleur}
      />
      <Text style={[styles.texte, { color: config.couleur }]}>{config.libelle}</Text>
    </View>
  );
}

// STYLES : l'apparence de l'écran. Rappels :
// "flex: 1" = prend toute la place disponible ; "flexDirection: 'row'" = éléments côte à côte ;
// "gap" = espace entre éléments ; "padding" = marge à l'intérieur ; "margin" = marge à l'extérieur.
const styles = StyleSheet.create({
  conteneur: { flexDirection: 'row', alignItems: 'center', gap: espace.xs },
  texte: { ...typo.legende, fontWeight: '600' },
});
