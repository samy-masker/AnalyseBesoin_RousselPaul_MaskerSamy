// ============================================================
// ANNEAU DE PROGRESSION : le cercle "2/5 traitées" de l'écran d'accueil.
// ============================================================
//
// On dessine avec "react-native-svg" : <Svg> est une zone de dessin,
// <Circle> dessine un cercle. Pour n'afficher qu'une PARTIE du cercle (l'arc),
// on utilise "strokeDasharray" : "longueur tracée, longueur vide".
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { couleurs, typo } from '../../theme';

type Props = {
  traitees: number; // ex. 2
  total: number;    // ex. 5
};

const TAILLE = 120;     // largeur et hauteur du dessin
const EPAISSEUR = 10;   // épaisseur du trait
const RAYON = (TAILLE - EPAISSEUR) / 2;          // le trait doit rester dans le dessin
const CENTRE = TAILLE / 2;
const LONGUEUR = 2 * Math.PI * RAYON;            // périmètre du cercle (2 x pi x rayon)

export function AnneauProgression({ traitees, total }: Props) {
  // Part du cercle à colorier, entre 0 et 1. Si total vaut 0 on évite la division par 0.
  const part = total === 0 ? 0 : traitees / total;

  return (
    <View
      style={styles.conteneur}
      accessible
      accessibilityLabel={`${traitees} interventions traitées sur ${total}`}
    >
      <Svg width={TAILLE} height={TAILLE}>
        {/* Cercle de fond (la piste), en bleu nuit clair */}
        <Circle
          cx={CENTRE} cy={CENTRE} r={RAYON}
          stroke={couleurs.bleuNuitClair} strokeWidth={EPAISSEUR} fill="none"
        />
        {/* Arc de progression : "tracé, puis vide". rotation -90 = on démarre en haut. */}
        <Circle
          cx={CENTRE} cy={CENTRE} r={RAYON}
          stroke={couleurs.flammeClair} strokeWidth={EPAISSEUR} fill="none"
          strokeDasharray={`${LONGUEUR * part} ${LONGUEUR}`}
          strokeLinecap="round"
          rotation={-90}
          origin={`${CENTRE}, ${CENTRE}`}
        />
      </Svg>
      {/* Texte au centre : position "absolute" = posé PAR-DESSUS le dessin */}
      <View style={styles.centre}>
        <Text style={styles.chiffre}>{traitees}/{total}</Text>
        <Text style={styles.legende}>traitées</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  conteneur: { width: TAILLE, height: TAILLE },
  centre: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  chiffre: { ...typo.chiffreCle, color: couleurs.surface },
  legende: { ...typo.legende, color: couleurs.texteSecondaireSurNuit },
});
