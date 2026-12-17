// ============================================================
// ÉCRAN 06 : CLIENT ABSENT
// Adresse : /intervention/<identifiant>/client-absent
// Règles RG11 et RG12 : possible seulement depuis "Sur place", 15 minutes après l'heure prévue,
// avec un motif obligatoire. Une photo est facultative. Une fois validé, plus de modification.
// Le contrôle des 15 minutes est fait par le service de Paul : son message s'affiche tel quel.
// ============================================================
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BoutonPrincipal, BoutonSecondaire, LigneChoix } from '../../../components';
import { prendreUnePhoto } from '../../../features/interventions/camera';
import {
  adresseComplete, ajouterMinutes, debutDe, finDe, heureDe, MOTIFS_ABSENCE,
} from '../../../features/interventions/outils';
import { ajouterPhoto, changerStatut, getClient, getIntervention } from '../../../services/intervention';
import { messageErreur } from '../../../services/helperReseau';
import { couleurs, espace, rayons, tailles, typo } from '../../../theme';
import type { Client, Intervention } from '../../../types';

export default function ClientAbsent() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // MÉMOIRE DE L'ÉCRAN
  const [intervention, setIntervention] = useState<Intervention | null>(null);
  const [client, setClient] = useState<Client | null>(null);
  const [motif, setMotif] = useState<string | null>(null);    // motif choisi (aucun au départ)
  const [nbPhotos, setNbPhotos] = useState(0);                // photos ajoutées depuis cet écran
  const [message, setMessage] = useState<string | null>(null); // erreur affichée en rouge
  const [enCours, setEnCours] = useState(false);
  const [erreurChargement, setErreurChargement] = useState<string | null>(null); // erreur si le serveur ne répond pas

  useEffect(() => {
    async function charger() {
      const trouvee = await getIntervention(id);
      if (!trouvee) return;
      setIntervention(trouvee);
      setClient(await getClient(trouvee.clientId));
    }
    // .catch : si le serveur ne répond pas, on affiche l'erreur au lieu de rester bloqué.
    charger().catch((e) => setErreurChargement(messageErreur(e, 'Chargement impossible.')));
  }, [id]);

  // Photo facultative : même appareil photo que l'écran Photos, classée "Avant" (état des lieux à l'arrivée).
  async function ajouterUnePhoto() {
    setMessage(null);
    const photo = await prendreUnePhoto();
    if (photo.erreur) {
      setMessage(photo.erreur);
      return;
    }
    if (!photo.uri) return; // annulé
    setEnCours(true);
    const reponse = await ajouterPhoto(id, photo.uri, 'AVANT');
    setEnCours(false);
    if (reponse.ok) setNbPhotos((n) => n + 1);
    else setMessage(reponse.erreur);
  }

  // Valide : on envoie le statut "Client absent" et le motif au service de Paul.
  async function valider() {
    if (!motif) return;
    setEnCours(true);
    setMessage(null);
    const reponse = await changerStatut(id, 'CLIENT_ABSENT', { motifAbsence: motif });
    setEnCours(false);
    if (reponse.ok) {
      router.back(); // retour à la fiche, qui affichera "Client absent" en lecture seule
    } else {
      setMessage(reponse.erreur); // par exemple : "...que 15 minutes après l'heure prévue."
    }
  }

  if (!intervention) {
    return (
      <View style={[styles.ecran, styles.centre, { paddingTop: insets.top }]}>
        <Text style={styles.info}>{erreurChargement ?? 'Chargement...'}</Text>
      </View>
    );
  }

  // Heure à partir de laquelle la déclaration est possible : heure prévue + 15 minutes.
  const possibleDepuis = ajouterMinutes(debutDe(intervention), 15);
  const arrivee = intervention.heureArrivee ? `Arrivé à ${heureDe(intervention.heureArrivee)}. ` : '';

  return (
    <View style={styles.ecran}>
      {/* ----- Bandeau bleu nuit ----- */}
      <View style={[styles.entete, { paddingTop: insets.top }]}>
        <Pressable style={styles.retour} onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Retour">
          <Ionicons name="chevron-back" size={26} color={couleurs.surface} />
          <Text style={styles.retourTexte}>Intervention</Text>
        </Pressable>
        <Text style={styles.enteteSousTitre}>{intervention.motif}, {debutDe(intervention)} - {finDe(intervention)}</Text>
        <Text style={styles.enteteTitre}>{client?.nom ?? ''}</Text>
        <Text style={styles.enteteAdresse}>{adresseComplete(intervention.adresse)}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.defilement}>
        <Text style={styles.consigne}>
          {arrivee}Déclaration possible depuis {possibleDepuis} (15 minutes après l&apos;heure prévue).
        </Text>

        {/* ----- Motif obligatoire ----- */}
        <View style={styles.titreAvecInfo}>
          <Text style={styles.titreSection}>Motif</Text>
          <Text style={styles.info}>obligatoire</Text>
        </View>
        <View style={styles.panneau}>
          {MOTIFS_ABSENCE.map((texte) => (
            <LigneChoix key={texte} texte={texte} choisi={motif === texte} onPress={() => setMotif(texte)} />
          ))}
        </View>

        {/* ----- Photo facultative ----- */}
        <View style={styles.titreAvecInfo}>
          <Text style={styles.titreSection}>Photo</Text>
          <Text style={styles.info}>facultative</Text>
        </View>
        <BoutonSecondaire texte="Ajouter une photo" icone="camera-outline" desactive={enCours} onPress={ajouterUnePhoto} />
        {nbPhotos > 0 && <Text style={styles.info}>{nbPhotos} photo{nbPhotos > 1 ? 's' : ''} ajoutée{nbPhotos > 1 ? 's' : ''}.</Text>}

        <Text style={styles.info}>
          Le planificateur est prévenu dès la synchronisation. Vous ne pourrez plus modifier cette intervention.
        </Text>
      </ScrollView>

      {/* ----- Barre du bas ----- */}
      <View style={[styles.barreBas, { paddingBottom: insets.bottom + espace.l }]}>
        {message && <Text style={styles.erreur}>{message}</Text>}
        <BoutonPrincipal texte="Valider : client absent" icone="checkmark" desactive={!motif || enCours} onPress={valider} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: couleurs.fond },
  centre: { alignItems: 'center', justifyContent: 'center' },
  entete: { backgroundColor: couleurs.bleuNuit, paddingHorizontal: espace.l, paddingBottom: espace.l },
  retour: { flexDirection: 'row', alignItems: 'center', minHeight: tailles.cibleMin, alignSelf: 'flex-start' },
  retourTexte: { ...typo.titreBarre, color: couleurs.surface },
  enteteSousTitre: { ...typo.corps, color: couleurs.texteSecondaireSurNuit, marginTop: espace.xs },
  enteteTitre: { ...typo.nomClient, color: couleurs.surface },
  enteteAdresse: { ...typo.corps, color: couleurs.surface },
  defilement: { padding: espace.l, gap: espace.m },
  consigne: {
    ...typo.corps, color: couleurs.information, padding: espace.l, backgroundColor: '#E4ECF7', borderRadius: rayons.panneau,
  },
  titreAvecInfo: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: espace.s },
  titreSection: { ...typo.titreSection, color: couleurs.encre },
  info: { ...typo.corps, color: couleurs.encreSecondaire },
  panneau: { backgroundColor: couleurs.surface, borderRadius: rayons.panneau, overflow: 'hidden' },
  barreBas: {
    gap: espace.s, paddingHorizontal: espace.l, paddingTop: espace.m,
    backgroundColor: couleurs.fond, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: couleurs.separateur,
  },
  erreur: { ...typo.corps, color: couleurs.rouge, padding: espace.m, backgroundColor: '#F8E4E2', borderRadius: rayons.interne },
});
