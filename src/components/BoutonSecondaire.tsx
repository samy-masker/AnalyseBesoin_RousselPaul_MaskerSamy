// ============================================================
// BOUTON SECONDAIRE : action moins importante (ex. "Appeler", "Itinéraire").
// Fond blanc, contour gris, texte bleu nuit. Icône ET texte, comme le bouton principal.
// Même principe que BoutonPrincipal (voir les explications dans ce fichier).
// ============================================================
import { Pressable, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { couleurs, espace, rayons, tailles, typo } from '../theme';

// NomIcone : la liste de tous les noms d'icônes qui existent.
type NomIcone = keyof typeof Ionicons.glyphMap;

// Props : les réglages donnés par l'écran qui utilise ce bouton.
type Props = {
  texte: string;
  icone: NomIcone;
  onPress: () => void;
  desactive?: boolean;
};

export function BoutonSecondaire({ texte, icone, onPress, desactive = false }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={desactive}
      accessibilityRole="button"
      accessibilityLabel={texte}
      style={({ pressed }) => [styles.bouton, desactive && styles.desactive, pressed && styles.appuye]}
    >
      <Ionicons name={icone} size={22} color={couleurs.bleuNuit} />
      <Text style={styles.texte}>{texte}</Text>
    </Pressable>
  );
}

// STYLES (rappels : voir BoutonPrincipal)
const styles = StyleSheet.create({
  bouton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: espace.s,
    minHeight: tailles.cibleMin,    // 48 px minimum : utilisable avec des gants
    paddingHorizontal: espace.l,
    borderRadius: rayons.interne,
    borderWidth: 1.5,               // épaisseur du contour
    borderColor: couleurs.contour,
    backgroundColor: couleurs.surface,
  },
  texte: { ...typo.corpsFort, color: couleurs.bleuNuit },
  appuye: { opacity: 0.7 },
  desactive: { opacity: 0.4 },
});
