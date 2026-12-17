// ============================================================
// ÉCRAN 11 : SIGNATURE DU CLIENT (facultative en première version)
// Adresse : /intervention/<identifiant>/signature
// Règle RG18 : la signature exige un compte rendu rempli, et une zone vide est refusée.
// On utilise la bibliothèque "react-native-signature-canvas" : elle affiche une zone de dessin
// (dans une WebView, c'est-à-dire une mini page web) et nous rend l'image de la signature.
// ============================================================
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import SignatureCanvas from 'react-native-signature-canvas';
import type { SignatureViewRef } from 'react-native-signature-canvas';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BoutonPrincipal } from '../../../components';
import { enregistrerSignature, getClient, getIntervention } from '../../../services/intervention';
import { messageErreur } from '../../../services/helperReseau';
import { couleurs, espace, rayons, tailles, typo } from '../../../theme';

// Style de la mini page web : on cache les boutons de la bibliothèque (on a les nôtres, plus gros)
// et on enlève son cadre (on dessine le nôtre, en pointillés).
const STYLE_ZONE_WEB = `
  .m-signature-pad--footer { display: none; }
  .m-signature-pad { box-shadow: none; border: none; }
  body, html { width: 100%; height: 100%; }
`;

export default function Signature() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // useRef : une "télécommande" vers la zone de signature, pour lui dire "efface" ou "donne-moi l'image".
  const zone = useRef<SignatureViewRef>(null);

  // MÉMOIRE DE L'ÉCRAN
  const [nom, setNom] = useState('');                  // nom du signataire (pré-rempli avec le client)
  const [aSigne, setASigne] = useState(false);         // vrai dès que le client a commencé à dessiner
  const [defilement, setDefilement] = useState(true);  // faux pendant qu'on dessine (sinon la page défile)
  const [message, setMessage] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);

  // Au démarrage : on pré-remplit le nom avec celui du client.
  useEffect(() => {
    async function charger() {
      const intervention = await getIntervention(id);
      if (!intervention) return;
      const client = await getClient(intervention.clientId);
      if (client) setNom(client.nom);
    }
    // .catch : si le serveur ne répond pas, on affiche l'erreur au lieu de rester bloqué.
    charger().catch((e) => setMessage(messageErreur(e, 'Chargement impossible.')));
  }, [id]);

  // Appelée par la bibliothèque quand on lui a demandé l'image : "image" est la signature en texte (base64).
  async function enregistrer(image: string) {
    setEnCours(true);
    setMessage(null);
    const reponse = await enregistrerSignature(id, image, nom.trim() || undefined);
    setEnCours(false);
    if (reponse.ok) {
      router.back(); // retour au récapitulatif
    } else {
      setMessage(reponse.erreur); // message de Paul affiché tel quel
    }
  }

  // "Valider" : on demande l'image à la zone. Elle répond par onOK (image) ou onEmpty (zone vide).
  function valider() {
    zone.current?.readSignature();
  }

  function effacer() {
    zone.current?.clearSignature();
    setASigne(false);
    setMessage(null);
  }

  return (
    <View style={styles.ecran}>
      {/* ----- Bandeau bleu nuit ----- */}
      <View style={[styles.entete, { paddingTop: insets.top }]}>
        <Pressable style={styles.retour} onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Retour">
          <Ionicons name="chevron-back" size={26} color={couleurs.surface} />
          <Text style={styles.retourTexte}>Récapitulatif</Text>
        </Pressable>
        <Text style={styles.enteteSousTitre}>Facultative en première version</Text>
        <Text style={styles.enteteTitre}>Signature du client</Text>
      </View>

      <ScrollView contentContainerStyle={styles.defilement} scrollEnabled={defilement} keyboardShouldPersistTaps="handled">
        <Text style={styles.libelle}>Nom du signataire</Text>
        <TextInput
          style={styles.saisie}
          value={nom}
          onChangeText={setNom}
          placeholder="Nom et prénom"
          placeholderTextColor={couleurs.encreSecondaire}
          accessibilityLabel="Nom du signataire"
        />

        <Text style={styles.libelle}>Signature</Text>
        <View style={styles.cadre}>
          <SignatureCanvas
            ref={zone}
            onOK={enregistrer}
            onEmpty={() => setMessage('Faites signer le client dans le cadre avant de valider.')}
            onBegin={() => { setASigne(true); setDefilement(false); }}  // le doigt commence à dessiner
            onEnd={() => setDefilement(true)}                          // le doigt se lève
            webStyle={STYLE_ZONE_WEB}
            penColor={couleurs.encre}
            backgroundColor={couleurs.surface}
            autoClear={false}
            trimWhitespace
          />
          {/* Texte d'aide qui disparaît dès que le client commence à signer (pointerEvents none : il ne bloque pas le doigt) */}
          {!aSigne && <Text style={styles.aide}>Signez dans le cadre</Text>}
        </View>
        <Pressable style={styles.zoneTactile} onPress={effacer} accessibilityRole="button" accessibilityLabel="Effacer la signature">
          <Text style={styles.lien}>Effacer</Text>
        </Pressable>

        {message && <Text style={styles.erreur}>{message}</Text>}

        <Text style={styles.info}>
          La signature prouve le passage du technicien. Elle n&apos;a pas de valeur juridique en première version.
        </Text>
      </ScrollView>

      {/* ----- Barre du bas ----- */}
      <View style={[styles.barreBas, { paddingBottom: insets.bottom + espace.l }]}>
        <BoutonPrincipal texte="Valider la signature" icone="checkmark" desactive={!aSigne || enCours} onPress={valider} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: couleurs.fond },
  entete: { backgroundColor: couleurs.bleuNuit, paddingHorizontal: espace.l, paddingBottom: espace.l },
  retour: { flexDirection: 'row', alignItems: 'center', minHeight: tailles.cibleMin, alignSelf: 'flex-start' },
  retourTexte: { ...typo.titreBarre, color: couleurs.surface },
  enteteSousTitre: { ...typo.corps, color: couleurs.texteSecondaireSurNuit, marginTop: espace.xs },
  enteteTitre: { ...typo.nomClient, color: couleurs.surface },
  defilement: { padding: espace.l, gap: espace.s },
  libelle: { ...typo.titreBarre, color: couleurs.encre, marginTop: espace.s },
  saisie: {
    ...typo.corps, color: couleurs.encre, minHeight: tailles.boutonPrincipal, paddingHorizontal: espace.m,
    backgroundColor: couleurs.surface, borderRadius: rayons.panneau, borderWidth: 1, borderColor: couleurs.contour,
  },
  // Cadre en pointillés autour de la zone de signature
  cadre: {
    height: 260, borderRadius: rayons.panneau, overflow: 'hidden', backgroundColor: couleurs.surface,
    borderWidth: 2, borderStyle: 'dashed', borderColor: couleurs.contour, justifyContent: 'flex-end',
  },
  aide: { ...typo.corps, color: couleurs.encreSecondaire, textAlign: 'center', paddingBottom: espace.l, pointerEvents: 'none' },
  zoneTactile: { minHeight: tailles.cibleMin, justifyContent: 'center', alignSelf: 'flex-start' },
  lien: { ...typo.corpsFort, color: couleurs.information, textDecorationLine: 'underline' },
  erreur: { ...typo.corps, color: couleurs.rouge, padding: espace.m, backgroundColor: '#F8E4E2', borderRadius: rayons.interne },
  info: { ...typo.corps, color: couleurs.encreSecondaire },
  barreBas: {
    paddingHorizontal: espace.l, paddingTop: espace.m,
    backgroundColor: couleurs.fond, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: couleurs.separateur,
  },
});
