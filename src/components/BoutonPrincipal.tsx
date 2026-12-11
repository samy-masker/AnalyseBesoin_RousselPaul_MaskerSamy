// ============================================================
// BOUTON PRINCIPAL : l'action la plus importante de l'écran (ex. "Je pars").
// Règle de design : UN SEUL bouton principal par écran.
// Il a toujours une icône ET un texte (aide pour les techniciens peu à l'aise).
// ============================================================
//
// QU'EST-CE QU'UN COMPOSANT ?
// C'est une fonction qui reçoit des réglages (les "props") et renvoie ce qu'il faut afficher.
// Ce qu'elle renvoie est écrit en JSX : du texte qui ressemble à du HTML (<Text>...</Text>).
// On l'écrit une fois, on le réutilise partout : <BoutonPrincipal texte="Je pars" ... />

// IMPORTS : on va chercher ce dont on a besoin dans des bibliothèques ou d'autres fichiers.
// Pressable = zone sur laquelle on peut appuyer. StyleSheet = outil pour écrire les styles.
// Text = affiche du texte (en React Native, tout texte doit être dans <Text>).
import { Pressable, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons'; // bibliothèque d'icônes
import { couleurs, espace, rayons, tailles, typo } from '../theme'; // notre thème

// NomIcone : la liste de tous les noms d'icônes qui existent
// (TypeScript refuse un nom inventé). On peut chercher une icône sur icons.expo.fyi.
type NomIcone = keyof typeof Ionicons.glyphMap;

// PROPS : les réglages que l'écran doit (ou peut) donner au bouton.
// Le "?" dans "desactive?" veut dire "facultatif".
type Props = {
  texte: string;        // texte affiché dans le bouton
  icone: NomIcone;      // nom de l'icône
  onPress: () => void;  // fonction appelée quand on appuie (ne renvoie rien)
  desactive?: boolean;  // true = bouton grisé, non cliquable
};

// Les accolades dans les parenthèses "{ texte, icone, ... }" récupèrent chaque réglage.
// "desactive = false" : si l'écran ne précise rien, la valeur par défaut est false.
export function BoutonPrincipal({ texte, icone, onPress, desactive = false }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={desactive}
      accessibilityRole="button"  // dit aux lecteurs d'écran que c'est un bouton
      accessibilityLabel={texte}  // texte lu à voix haute par les lecteurs d'écran
      // "pressed" vaut true pendant que le doigt appuie : on baisse alors l'opacité.
      // [a, b && c] : liste de styles. "b && c" = ajoute c seulement si b est vrai.
      style={({ pressed }) => [styles.bouton, desactive && styles.desactive, pressed && styles.appuye]}
    >
      <Ionicons name={icone} size={24} color={couleurs.surface} />
      <Text style={styles.texte}>{texte}</Text>
    </Pressable>
  );
}

// STYLES : l'apparence du composant. Rappels :
// "flex: 1" = prend toute la place disponible ; "flexDirection: 'row'" = éléments côte à côte ;
// "gap" = espace entre éléments ; "padding" = marge à l'intérieur ; "margin" = marge à l'extérieur.
const styles = StyleSheet.create({
  bouton: {
    flexDirection: 'row',           // icône à gauche, texte à droite
    alignItems: 'center',           // centré verticalement
    justifyContent: 'center',       // centré horizontalement
    gap: espace.s,                  // espace entre l'icône et le texte
    height: tailles.boutonPrincipal,
    borderRadius: rayons.panneau,   // coins arrondis
    backgroundColor: couleurs.flamme,
  },
  texte: { ...typo.bouton, color: couleurs.surface },
  appuye: { opacity: 0.7 },         // légèrement transparent pendant l'appui
  desactive: { opacity: 0.4 },      // bouton grisé
});
