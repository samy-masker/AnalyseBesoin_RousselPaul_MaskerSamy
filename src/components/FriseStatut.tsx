// ============================================================
// FRISE DE STATUT : les 4 grandes étapes d'une intervention (Planifiée, En route, Sur place, Terminée).
// Étape faite = rond orange avec une coche ; étape en cours = rond avec un point ; à venir = rond vide.
// Elle se pose sur le fond bleu nuit du haut de la fiche.
// ============================================================
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { couleurs, typo } from '../theme';

const ETAPES = ['Planifiée', 'En route', 'Sur place', 'Terminée'];

type Props = {
  etape: number; // l'étape en cours : 0 = Planifiée, 1 = En route, 2 = Sur place, 3 = Terminée
};

export function FriseStatut({ etape }: Props) {
  return (
    <View style={styles.frise} accessible accessibilityLabel={`Étape ${etape + 1} sur 4 : ${ETAPES[etape]}`}>
      {/* .map() : une colonne par étape. "index" = la position (0, 1, 2, 3). */}
      {ETAPES.map((nom, index) => {
        const fait = index < etape;       // étape déjà passée
        const courant = index === etape;  // étape actuelle
        return (
          <View key={nom} style={styles.colonne}>
            <View style={styles.rangee}>
              {/* Trait à gauche du rond (invisible pour la 1re étape) */}
              <View style={[styles.trait, index === 0 && styles.invisible, index <= etape && styles.traitFait]} />
              <View style={[styles.rond, fait && styles.rondFait, courant && styles.rondCourant]}>
                {fait && <Ionicons name="checkmark" size={16} color={couleurs.bleuNuit} />}
                {courant && <View style={styles.point} />}
              </View>
              {/* Trait à droite du rond (invisible pour la dernière étape) */}
              <View style={[styles.trait, index === ETAPES.length - 1 && styles.invisible, index < etape && styles.traitFait]} />
            </View>
            <Text style={[styles.etiquette, courant && styles.etiquetteCourante]}>{nom}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  frise: { flexDirection: 'row' },
  colonne: { flex: 1, alignItems: 'center' }, // 4 colonnes de même largeur
  rangee: { flexDirection: 'row', alignItems: 'center' },
  trait: { flex: 1, height: 3, backgroundColor: couleurs.contourSurNuit },
  traitFait: { backgroundColor: couleurs.flammeClair },
  invisible: { opacity: 0 }, // garde la place mais ne se voit pas
  rond: {
    width: 26, height: 26, borderRadius: 13, borderWidth: 3, borderColor: couleurs.contourSurNuit,
    alignItems: 'center', justifyContent: 'center',
  },
  rondFait: { backgroundColor: couleurs.flammeClair, borderColor: couleurs.flammeClair },
  rondCourant: { borderColor: couleurs.flammeClair },
  point: { width: 10, height: 10, borderRadius: 5, backgroundColor: couleurs.flammeClair },
  etiquette: { ...typo.legende, color: couleurs.texteSecondaireSurNuit, marginTop: 6 },
  etiquetteCourante: { color: couleurs.surface, fontWeight: '700' },
});
