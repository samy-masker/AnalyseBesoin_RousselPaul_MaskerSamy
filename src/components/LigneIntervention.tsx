// LIGNE D'INTERVENTION : une ligne de la liste du jour.
// Trois colonnes : l'heure, le type + le client, le statut.
// Toute la ligne est cliquable (hauteur minimale 58 px, pensée pour les gants).
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { couleurs, espace, tailles, typo } from '../theme';
import type { StatutCle } from '../theme';
import { BadgeStatut } from './BadgeStatut';

type Props = {
  heure: string;     // ex. "08:00"
  titre: string;     // type d'intervention, texte court. ex. "Panne PAC"
  client: string;    // ex. "M. Garnier"
  ville: string;     // adresse courte. ex. "Lyon 8e"
  statut: StatutCle;
  onPress: () => void;
};

export function LigneIntervention({ heure, titre, client, ville, statut, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${heure}, ${titre}, ${client}, ${ville}`}
      style={({ pressed }) => [styles.ligne, pressed && styles.appuye]}
    >
      <Text style={styles.heure}>{heure}</Text>
      <View style={styles.centre}>
        {/* numberOfLines={1} : pas de retour à la ligne, le texte est coupé avec "..." */}
        <Text style={styles.titre} numberOfLines={1}>{titre}</Text>
        <Text style={styles.detail} numberOfLines={1}>{client}, {ville}</Text>
      </View>
      <BadgeStatut statut={statut} />
    </Pressable>
  );
}

// STYLES : l'apparence de l'écran. Rappels :
// "flex: 1" = prend toute la place disponible ; "flexDirection: 'row'" = éléments côte à côte ;
// "gap" = espace entre éléments ; "padding" = marge à l'intérieur ; "margin" = marge à l'extérieur.
const styles = StyleSheet.create({
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espace.m,
    minHeight: tailles.ligneMin,
    paddingHorizontal: espace.l,
    paddingVertical: espace.s,
    backgroundColor: couleurs.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: couleurs.separateur,
  },
  // "tabular-nums" : les chiffres ont la même largeur, les heures sont bien alignées
  heure: { ...typo.corps, width: 50, color: couleurs.encreSecondaire, fontVariant: ['tabular-nums'] },
  centre: { flex: 1 }, // prend toute la place restante entre l'heure et le statut
  titre: { ...typo.corpsFort, color: couleurs.encre },
  detail: { ...typo.legende, color: couleurs.encreSecondaire },
  appuye: { opacity: 0.7 },
});
