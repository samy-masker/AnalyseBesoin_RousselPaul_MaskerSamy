// ============================================================
// BARRE DU HAUT (bleu nuit) commune aux écrans principaux :
// pastille des initiales (gauche), titre (centre), icône de synchro (droite).
// Le titre change selon l'écran : <EnteteAppli titre="Mon planning" />
// ============================================================
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
// Valeurs provisoires, remplacées plus tard par les vraies données de Paul.
import { useFileSynchro } from '../offline';
import { getInitiales } from '../features/session/session';
import { couleurs, typo } from '../theme';

type Props = {
  titre: string;
};

export function EnteteAppli({ titre }: Props) {
  const router = useRouter(); // permet de changer d'écran : router.push('/profil')
  // Nombre réel d'actions à envoyer : en attente + en erreur (lu dans la file de Paul)
  const synchro = useFileSynchro();
  const actionsAEnvoyer = synchro.enAttente + synchro.erreurs;
  return (
    <View style={styles.barre}>
      {/* Pastille avec les initiales : ouvre le profil */}
      <Pressable
        style={styles.avatar}
        onPress={() => router.push('/profil')}
        accessibilityRole="button"
        accessibilityLabel="Ouvrir mon profil"
      >
        <Text style={styles.initiales}>{getInitiales()}</Text>
      </Pressable>

      <Text style={styles.titre}>{titre}</Text>

      {/* Icône de synchro avec le nombre d'actions en attente : ouvre l'écran Synchro */}
      <Pressable
        style={styles.boutonSynchro}
        onPress={() => router.push('/synchro')}
        accessibilityRole="button"
        accessibilityLabel={`Synchronisation, ${actionsAEnvoyer} actions en attente`}
      >
        <Ionicons name="sync" size={28} color={couleurs.surface} />
        {/* "cond && <Element />" : l'élément n'apparaît que si la condition est vraie */}
        {actionsAEnvoyer > 0 && (
          <View style={styles.pastille}>
            <Text style={styles.pastilleTexte}>{actionsAEnvoyer}</Text>
          </View>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  barre: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between', // un élément à gauche, un au centre, un à droite
    minHeight: 56,
  },
  avatar: {
    width: 48, height: 48, borderRadius: 24, // rayon = moitié de la taille : cercle parfait
    borderWidth: 2, borderColor: couleurs.contourSurNuit,
    alignItems: 'center', justifyContent: 'center',
  },
  initiales: { ...typo.corpsFort, color: couleurs.surface },
  titre: { ...typo.titreBarre, color: couleurs.surface },
  boutonSynchro: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  // Pastille orange avec le nombre, posée en haut à droite de l'icône
  pastille: {
    position: 'absolute', top: 2, right: 0,
    minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 5,
    backgroundColor: couleurs.flamme, alignItems: 'center', justifyContent: 'center',
  },
  pastilleTexte: { ...typo.petiteLegende, color: couleurs.surface },
});
