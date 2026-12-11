// ECRAN PROVISOIRE "planning" : il affiche seulement son nom.
// Il sera remplacé par le vrai écran dans un prochain commit.
import { StyleSheet, Text, View } from 'react-native';
import { couleurs, typo } from '../../theme';

export default function Ecran() {
  return (
    <View style={styles.conteneur}>
      <Text style={styles.texte}>planning</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  conteneur: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: couleurs.fond },
  texte: { ...typo.titreSection, color: couleurs.encre },
});
