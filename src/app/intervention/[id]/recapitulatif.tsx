// ============================================================
// ÉCRAN 10 : RÉCAPITULATIF ET CLÔTURE
// Adresse : /intervention/<identifiant>/recapitulatif
// Règle RG30 : un récapitulatif (compte rendu, pièces, photos) est affiché avant la clôture.
// Règle RG20 : la clôture exige un compte rendu ; si un élément manque, il est signalé.
// Le bouton "Clôturer" reste grisé tant que tout n'est pas complet.
// ============================================================
import { useCallback, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import type { Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BoutonPrincipal, BoutonSecondaire } from '../../../components';
import { CHAMPS, estRempli, lireChamps } from '../../../features/interventions/compteRendu';
import { PHOTOS_MIN } from '../../../features/interventions/outils';
import { cloturer, getClient, getIntervention, getPieces } from '../../../services/intervention';
import { messageErreur } from '../../../services/helperReseau';
import { couleurs, espace, rayons, statuts, tailles, typo } from '../../../theme';
import type { Intervention, Piece } from '../../../types';

export default function Recapitulatif() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // MÉMOIRE DE L'ÉCRAN
  const [intervention, setIntervention] = useState<Intervention | null>(null);
  const [catalogue, setCatalogue] = useState<Piece[]>([]);  // pour afficher le nom des pièces
  const [titre, setTitre] = useState('');
  const [message, setMessage] = useState<string | null>(null); // erreur renvoyée par le service de Paul
  const [enCours, setEnCours] = useState(false);               // vrai pendant la clôture
  const [erreurChargement, setErreurChargement] = useState<string | null>(null); // erreur si le serveur ne répond pas

  // useFocusEffect : recharge les données à chaque retour sur cet écran
  // (le technicien peut aller ajouter une photo, puis revenir ici : le récapitulatif doit être à jour).
  useFocusEffect(useCallback(() => {
    async function charger() {
      const trouvee = await getIntervention(id);
      if (!trouvee) return;
      const client = await getClient(trouvee.clientId);
      setCatalogue(await getPieces());
      setIntervention(trouvee);
      setTitre(client ? `${client.nom}, ${trouvee.motif.toLowerCase()}` : trouvee.motif);
    }
    // .catch : si le serveur ne répond pas, on affiche l'erreur au lieu de rester bloqué.
    charger().catch((e) => setErreurChargement(messageErreur(e, 'Chargement impossible.')));
  }, [id]));

  // Envoie la clôture au service de Paul. S'il refuse, on affiche son message tel quel.
  async function cloturerIntervention() {
    setEnCours(true);
    setMessage(null);
    const resultat = await cloturer(id);
    setEnCours(false);
    if (resultat.ok) {
      router.back(); // retour à la fiche, qui affichera "Terminée"
    } else {
      setMessage(resultat.erreur);
    }
  }

  if (!intervention) {
    return (
      <View style={[styles.ecran, styles.centre, { paddingTop: insets.top }]}>
        <Text style={styles.info}>{erreurChargement ?? 'Chargement...'}</Text>
      </View>
    );
  }

  // CE QUI MANQUE (règles RG17 et RG20)
  const champs = lireChamps(intervention.compteRendu?.contenu);
  const champsManquants = CHAMPS.filter((champ) => !estRempli(champs, champ.cle));
  const photosManquantes = Math.max(0, PHOTOS_MIN - intervention.photos.length);
  const complet = champsManquants.length === 0 && photosManquantes === 0;
  const cloturable = intervention.statut === 'SUR_PLACE' || intervention.statut === 'CHANTIER_EN_COURS';

  // SIGNATURE (facultative, règle RG18). L'image est un texte "base64" : on le transforme en adresse d'image.
  const signature = intervention.signature;
  const adresseSignature = signature
    ? (signature.imageBase64.startsWith('data:') ? signature.imageBase64 : `data:image/png;base64,${signature.imageBase64}`)
    : null;

  return (
    <View style={styles.ecran}>
      {/* ----- Bandeau bleu nuit ----- */}
      <View style={[styles.entete, { paddingTop: insets.top }]}>
        <Pressable style={styles.retour} onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Retour">
          <Ionicons name="chevron-back" size={26} color={couleurs.surface} />
          <Text style={styles.retourTexte}>Intervention</Text>
        </Pressable>
        <Text style={styles.enteteSousTitre}>{titre}</Text>
        <Text style={styles.enteteTitre}>Récapitulatif</Text>
      </View>

      <ScrollView contentContainerStyle={styles.defilement}>
        {/* ----- Encadrés orange : ce qui manque, avec un lien pour le compléter ----- */}
        {champsManquants.length > 0 && (
          <View style={styles.manque}>
            <Text style={styles.manqueTexte}>
              Compte rendu incomplet : {champsManquants.map((champ) => champ.libelle).join(', ')}.
            </Text>
            <Pressable
              style={styles.zoneTactile}
              onPress={() => router.push(`/intervention/${id}/compte-rendu` as Href)}
              accessibilityRole="button"
            >
              <Text style={styles.lien}>Compléter le compte rendu</Text>
            </Pressable>
          </View>
        )}
        {photosManquantes > 0 && (
          <View style={styles.manque}>
            <Text style={styles.manqueTexte}>
              Il manque {photosManquantes} photo{photosManquantes > 1 ? 's' : ''} ({PHOTOS_MIN} minimum).
            </Text>
            <Pressable
              style={styles.zoneTactile}
              onPress={() => router.push(`/intervention/${id}/photos` as Href)}
              accessibilityRole="button"
            >
              <Text style={styles.lien}>Ajouter une photo</Text>
            </Pressable>
          </View>
        )}

        {/* ----- Compte rendu ----- */}
        <Text style={styles.titreSection}>Compte rendu</Text>
        <View style={styles.panneau}>
          {CHAMPS.map((champ) => (
            <View key={champ.cle} style={styles.ligne}>
              <Text style={styles.info}>{champ.libelle}</Text>
              {estRempli(champs, champ.cle)
                ? <Text style={styles.valeur}>{champs[champ.cle]}</Text>
                : <Text style={styles.nonRenseigne}>Non renseigné</Text>}
            </View>
          ))}
        </View>

        {/* ----- Pièces ----- */}
        <View style={styles.titreAvecInfo}>
          <Text style={styles.titreSection}>Pièces</Text>
          <Text style={styles.info}>{intervention.piecesUtilisees.length}</Text>
        </View>
        <View style={styles.panneau}>
          {intervention.piecesUtilisees.length === 0 && <Text style={styles.vide}>Aucune pièce (facultatif).</Text>}
          {intervention.piecesUtilisees.map((utilisee) => (
            <View key={utilisee.pieceId} style={styles.ligne}>
              <Text style={styles.valeur}>
                {catalogue.find((piece) => piece.id === utilisee.pieceId)?.libelle ?? utilisee.pieceId}
              </Text>
              <Text style={styles.info}>Quantité : {utilisee.quantite}</Text>
            </View>
          ))}
        </View>

        {/* ----- Photos ----- */}
        <View style={styles.titreAvecInfo}>
          <Text style={styles.titreSection}>Photos</Text>
          <Text style={styles.info}>{intervention.photos.length}</Text>
        </View>
        <View style={styles.panneau}>
          {intervention.photos.length === 0 && <Text style={styles.vide}>Aucune photo.</Text>}
          <View style={styles.miniatures}>
            {intervention.photos.map((photo) => (
              <View key={photo.id} style={styles.miniature}>
                <Image source={{ uri: photo.uri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
              </View>
            ))}
          </View>
        </View>

        {/* ----- Signature du client (facultative en première version) ----- */}
        <View style={styles.titreAvecInfo}>
          <Text style={styles.titreSection}>Signature du client</Text>
          <Text style={styles.info}>facultative</Text>
        </View>
        <View style={styles.panneau}>
          {signature && adresseSignature ? (
            <View style={styles.ligne}>
              <Image source={{ uri: adresseSignature }} style={styles.imageSignature} resizeMode="contain" />
              <Text style={styles.info}>{signature.nomSignataire ? `Signé par ${signature.nomSignataire}` : 'Signé'}</Text>
            </View>
          ) : (
            <Text style={styles.vide}>Pas de signature.</Text>
          )}
        </View>
        {/* La signature exige un compte rendu rempli (RG18) : bouton grisé sinon */}
        <BoutonSecondaire
          texte={signature ? 'Refaire la signature' : 'Faire signer le client'}
          icone="create-outline"
          desactive={champsManquants.length > 0 || !cloturable}
          onPress={() => router.push(`/intervention/${id}/signature` as Href)}
        />
        {champsManquants.length > 0 && <Text style={styles.info}>Remplissez d&apos;abord le compte rendu pour faire signer le client.</Text>}
      </ScrollView>

      {/* ----- Barre du bas ----- */}
      <View style={[styles.barreBas, { paddingBottom: insets.bottom + espace.l }]}>
        {message && <Text style={styles.erreur}>{message}</Text>}
        <BoutonPrincipal
          texte="Clôturer"
          icone="checkmark"
          desactive={!complet || !cloturable || enCours}
          onPress={cloturerIntervention}
        />
        {(!complet || !cloturable) && (
          <Text style={styles.indication}>
            {cloturable ? 'Clôture possible quand tout est complet' : 'Cette intervention ne peut plus être clôturée'}
          </Text>
        )}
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
  defilement: { padding: espace.l, gap: espace.s },
  // Encadré "il manque quelque chose" : couleurs du statut "Client absent" (ambre)
  manque: { padding: espace.l, backgroundColor: statuts.CLIENT_ABSENT.fond, borderRadius: rayons.panneau },
  manqueTexte: { ...typo.titreBarre, color: statuts.CLIENT_ABSENT.couleur },
  zoneTactile: { minHeight: tailles.cibleMin, justifyContent: 'center' },
  lien: { ...typo.corpsFort, color: couleurs.information, textDecorationLine: 'underline' },
  titreSection: { ...typo.titreSection, color: couleurs.encre, marginTop: espace.m },
  titreAvecInfo: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  info: { ...typo.corps, color: couleurs.encreSecondaire },
  panneau: { backgroundColor: couleurs.surface, borderRadius: rayons.panneau, overflow: 'hidden' },
  ligne: {
    paddingHorizontal: espace.l, paddingVertical: espace.m,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: couleurs.separateur,
  },
  valeur: { ...typo.corpsFort, color: couleurs.encre, fontWeight: '700' },
  nonRenseigne: { ...typo.corpsFort, color: statuts.CLIENT_ABSENT.couleur },
  vide: { ...typo.corps, color: couleurs.encreSecondaire, padding: espace.l },
  miniatures: { flexDirection: 'row', flexWrap: 'wrap', gap: espace.s, padding: espace.m },
  imageSignature: { width: '100%', height: 100, backgroundColor: couleurs.surface },
  miniature: { width: 72, height: 72, borderRadius: rayons.interne, overflow: 'hidden', backgroundColor: couleurs.separateur },
  barreBas: {
    gap: espace.s, paddingHorizontal: espace.l, paddingTop: espace.m,
    backgroundColor: couleurs.fond, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: couleurs.separateur,
  },
  erreur: { ...typo.corps, color: couleurs.rouge, padding: espace.m, backgroundColor: '#F8E4E2', borderRadius: rayons.interne },
  indication: { ...typo.corps, color: couleurs.encreSecondaire, textAlign: 'center' },
});
