// ============================================================
// FENÊTRE "POURQUOI INTERROMPRE ?" (écran 07)
// Une "Modal" est une fenêtre qui s'affiche par-dessus l'écran (ici, un panneau qui monte du bas).
// Le technicien DOIT choisir un motif (règle RG32) : le bouton reste grisé sans choix.
// Cette fenêtre ne parle pas au service de Paul : elle renvoie le choix à la fiche (onConfirmer),
// qui fait l'appel et nous donne le message d'erreur éventuel.
// ============================================================
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LigneChoix } from '../../components';
import { couleurs, espace, rayons, tailles, typo } from '../../theme';
import { LABELS_SOUS_STATUT, SOUS_STATUTS } from '../../types';
import type { SousStatut } from '../../types';

type Props = {
  visible: boolean;                              // true = la fenêtre est ouverte
  enCours: boolean;                              // true = l'interruption est en cours d'envoi
  message: string | null;                        // erreur renvoyée par le service de Paul
  onAnnuler: () => void;                         // fermer sans rien faire
  onConfirmer: (sousStatut: SousStatut) => void; // valider avec le motif choisi
};

export function ModaleInterruption({ visible, enCours, message, onAnnuler, onConfirmer }: Props) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onAnnuler}>
      {visible && (
        <ContenuInterruption
          enCours={enCours}
          message={message}
          onAnnuler={onAnnuler}
          onConfirmer={onConfirmer}
        />
      )}
    </Modal>
  );
}

function ContenuInterruption({
  enCours,
  message,
  onAnnuler,
  onConfirmer,
}: Omit<Props, 'visible'>) {
  const insets = useSafeAreaInsets();
  const [choix, setChoix] = useState<SousStatut | null>(null); // motif choisi (aucun au départ)

  return (
    <>
      {/* Fond sombre : appuyer dessus ferme la fenêtre */}
      <Pressable style={styles.fond} onPress={onAnnuler} accessibilityLabel="Fermer" />
      <View style={[styles.panneau, { paddingBottom: insets.bottom + espace.l }]}>
        <Text style={styles.titre}>Pourquoi interrompre ?</Text>
        <Text style={styles.consigne}>Choix obligatoire. Le planificateur replanifiera l&apos;intervention.</Text>

        <View style={styles.liste}>
          {/* SOUS_STATUTS est la liste de Paul : on affiche son libellé en français pour chacun */}
          {SOUS_STATUTS.map((sousStatut) => (
            <LigneChoix
              key={sousStatut}
              texte={LABELS_SOUS_STATUT[sousStatut]}
              choisi={choix === sousStatut}
              onPress={() => setChoix(sousStatut)}
            />
          ))}
        </View>

        {message && <Text style={styles.erreur}>{message}</Text>}

        {/* Bouton rouge (action qui arrête l'intervention). Grisé tant qu'aucun motif n'est choisi. */}
        <Pressable
          style={[styles.confirmer, (!choix || enCours) && styles.confirmerGrise]}
          disabled={!choix || enCours}
          onPress={() => choix && onConfirmer(choix)}
          accessibilityRole="button"
          accessibilityLabel="Confirmer l'interruption"
        >
          <Ionicons name="checkmark" size={24} color={!choix || enCours ? couleurs.encreSecondaire : couleurs.surface} />
          <Text style={[styles.confirmerTexte, (!choix || enCours) && styles.confirmerTexteGrise]}>
            Confirmer l&apos;interruption
          </Text>
        </Pressable>
        <Pressable style={styles.annuler} onPress={onAnnuler} accessibilityRole="button">
          <Text style={styles.annulerTexte}>Annuler</Text>
        </Pressable>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  fond: { flex: 1, backgroundColor: 'rgba(22, 32, 46, 0.5)' },
  panneau: {
    gap: espace.m, paddingHorizontal: espace.l, paddingTop: espace.xxl,
    backgroundColor: couleurs.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24,
  },
  titre: { ...typo.nomClient, fontSize: 24, color: couleurs.encre },
  consigne: { ...typo.corps, color: couleurs.encreSecondaire },
  liste: { borderWidth: 1, borderColor: couleurs.separateur, borderRadius: rayons.panneau, overflow: 'hidden' },
  erreur: { ...typo.corps, color: couleurs.rouge, padding: espace.m, backgroundColor: '#F8E4E2', borderRadius: rayons.interne },
  confirmer: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: espace.s,
    minHeight: tailles.boutonPrincipal, borderRadius: rayons.panneau, backgroundColor: couleurs.rouge,
  },
  confirmerGrise: { backgroundColor: couleurs.separateur },
  confirmerTexte: { ...typo.bouton, color: couleurs.surface },
  confirmerTexteGrise: { color: couleurs.encreSecondaire },
  annuler: { minHeight: tailles.cibleMin, alignItems: 'center', justifyContent: 'center' },
  annulerTexte: { ...typo.corpsFort, color: couleurs.encre, textDecorationLine: 'underline' },
});
