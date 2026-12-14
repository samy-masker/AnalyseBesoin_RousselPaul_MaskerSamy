// ============================================================
// LIGNE DE CHOIX : une ligne "rond + texte" pour choisir UNE option dans une liste
// (comme les boutons radio d'un formulaire). Utilisée pour le motif de client absent
// et pour le motif d'interruption.
// Le rond est plein et orange quand l'option est choisie : symbole ET couleur,
// jamais la couleur seule.
// ============================================================
import { Pressable, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { couleurs, espace, tailles, typo } from '../theme';

type Props = {
  texte: string;        // texte de l'option
  choisi: boolean;      // true = cette option est celle choisie
  onPress: () => void;  // appelée quand on appuie sur la ligne
};

export function LigneChoix({ texte, choisi, onPress }: Props) {
  return (
    <Pressable
      style={styles.ligne}
      onPress={onPress}
      accessibilityRole="radio"            // dit aux lecteurs d'écran que c'est un choix unique
      accessibilityState={{ checked: choisi }}
      accessibilityLabel={texte}
    >
      <Ionicons
        name={choisi ? 'radio-button-on' : 'radio-button-off'}
        size={28}
        color={choisi ? couleurs.flamme : couleurs.contour}
      />
      <Text style={styles.texte}>{texte}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  ligne: {
    flexDirection: 'row', alignItems: 'center', gap: espace.m, minHeight: tailles.ligneMin,
    paddingHorizontal: espace.l, paddingVertical: espace.m,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: couleurs.separateur,
  },
  texte: { ...typo.titreBarre, color: couleurs.encre, flex: 1 },
});
