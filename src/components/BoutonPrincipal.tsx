// BOUTON PRINCIPAL : l'action la plus importante de l'écran (ex. "Je pars").
// Règle de design : UN SEUL bouton principal par écran.
// Il a toujours une icône ET un texte (aide pour les techniciens peu à l'aise).
import { Pressable, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { couleurs, espace, rayons, tailles, typo } from '../theme';

// NomIcone : la liste de tous les noms d'icônes qui existent (TypeScript refuse un nom inventé).
type NomIcone = keyof typeof Ionicons.glyphMap;

type Props = {
  texte: string;        // texte affiché dans le bouton
  icone: NomIcone;      // nom de l'icône (liste : icons.expo.fyi)
  onPress: () => void;  // fonction appelée quand on appuie
  desactive?: boolean;  // true = bouton grisé, non cliquable
};

// "Pressable" : une zone sur laquelle on peut appuyer (comme un bouton cliquable).
export function BoutonPrincipal({ texte, icone, onPress, desactive = false }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={desactive}
      accessibilityRole="button"
      accessibilityLabel={texte}
      // "pressed" vaut true pendant l'appui : on baisse l'opacité (retour visuel)
      style={({ pressed }) => [styles.bouton, desactive && styles.desactive, pressed && styles.appuye]}
    >
      <Ionicons name={icone} size={24} color={couleurs.surface} />
      <Text style={styles.texte}>{texte}</Text>
    </Pressable>
  );
}

// STYLES : l'apparence de l'écran. Rappels :
// "flex: 1" = prend toute la place disponible ; "flexDirection: 'row'" = éléments côte à côte ;
// "gap" = espace entre éléments ; "padding" = marge à l'intérieur ; "margin" = marge à l'extérieur.
const styles = StyleSheet.create({
  bouton: {
    flexDirection: 'row',           // icône à gauche, texte à droite
    alignItems: 'center',
    justifyContent: 'center',
    gap: espace.s,
    height: tailles.boutonPrincipal,
    borderRadius: rayons.panneau,
    backgroundColor: couleurs.flamme,
  },
  texte: { ...typo.bouton, color: couleurs.surface },
  appuye: { opacity: 0.7 },
  desactive: { opacity: 0.4 },
});
