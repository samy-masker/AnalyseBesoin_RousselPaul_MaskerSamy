// ============================================================
// ÉCRAN 09 : PHOTOS
// Adresse : /intervention/<identifiant>/photos
// Règle RG17 : photos prises une fois "Sur place", 2 minimum (avant et après), 50 maximum.
// Les photos restent dans l'application (elles ne sont pas enregistrées dans la galerie).
// ============================================================
import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker'; // bibliothèque Expo qui ouvre l'appareil photo
import { useLocalSearchParams, useRouter } from 'expo-router';
import type { Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BoutonPrincipal } from '../../../components';
import { heureDe, PHOTOS_MAX, PHOTOS_MIN } from '../../../features/interventions/outils';
import { ajouterPhoto, getClient, getIntervention } from '../../../services/intervention';
import { couleurs, espace, rayons, tailles, typo } from '../../../theme';
import type { Photo, TypePhoto } from '../../../types';

export default function Photos() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // Taille d'une vignette : 2 par ligne, carrées. On calcule le côté à partir de la largeur de l'écran
  // (largeur - marges gauche et droite - espace entre les 2 vignettes) / 2.
  const { width: largeurEcran } = useWindowDimensions();
  const cote = Math.floor((largeurEcran - 2 * espace.l - espace.m) / 2);

  // MÉMOIRE DE L'ÉCRAN
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [titre, setTitre] = useState('');
  const [message, setMessage] = useState<string | null>(null); // erreur affichée en rouge
  const [enCours, setEnCours] = useState(false);               // vrai pendant l'ajout d'une photo
  // Le technicien choisit si la PROCHAINE photo est "Avant" ou "Après" (il peut en prendre plusieurs de chaque).
  const [typeChoisi, setTypeChoisi] = useState<TypePhoto>('AVANT');

  // Au démarrage : on charge l'intervention (ses photos) et son client.
  useEffect(() => {
    async function charger() {
      const intervention = await getIntervention(id);
      if (!intervention) return;
      const client = await getClient(intervention.clientId);
      setPhotos([...intervention.photos]);
      setTitre(client ? `${client.nom}, ${intervention.motif.toLowerCase()}` : intervention.motif);
    }
    charger();
  }, [id]);

  // Ouvre l'appareil photo, puis envoie la photo au service de Paul.
  async function prendrePhoto() {
    setMessage(null);

    // 1. Le téléphone demande l'autorisation d'utiliser l'appareil photo (une seule fois).
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      setMessage("L'accès à l'appareil photo est refusé. Autorisez-le dans les réglages du téléphone.");
      return;
    }

    // 2. On ouvre l'appareil photo. quality = 0.6 : photo un peu compressée (moins lourde à synchroniser).
    const resultat = await ImagePicker.launchCameraAsync({ quality: 0.6 });
    if (resultat.canceled) return; // le technicien a fermé l'appareil photo sans photographier

    // 3. L'adresse du fichier photo est dans resultat.assets[0].uri
    const fichier = resultat.assets[0];
    if (!fichier) return;

    // 4. On envoie la photo avec le type choisi par le technicien (Avant ou Après).
    setEnCours(true);
    const reponse = await ajouterPhoto(id, fichier.uri, typeChoisi);
    setEnCours(false);
    if (reponse.ok) {
      setPhotos([...reponse.intervention.photos]); // copie : l'écran se redessine
    } else {
      setMessage(reponse.erreur); // message de Paul affiché tel quel
    }
  }

  const nb = photos.length;
  const complet = nb >= PHOTOS_MIN;
  const maximumAtteint = nb >= PHOTOS_MAX;

  return (
    <View style={styles.ecran}>
      {/* ----- Bandeau bleu nuit ----- */}
      <View style={[styles.entete, { paddingTop: insets.top }]}>
        <Pressable style={styles.retour} onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Retour">
          <Ionicons name="chevron-back" size={26} color={couleurs.surface} />
          <Text style={styles.retourTexte}>Intervention</Text>
        </Pressable>
        <Text style={styles.enteteSousTitre}>{titre}</Text>
        <Text style={styles.enteteTitre}>Photos</Text>
      </View>

      <ScrollView contentContainerStyle={styles.defilement}>
        <Text style={styles.consigne}>
          Photographiez l'installation avant et après les travaux. Pas de personnes ni d'objets personnels. Prévenez le client.
        </Text>

        {message && <Text style={styles.erreur}>{message}</Text>}

        <View style={styles.titreAvecInfo}>
          <Text style={styles.titreSection}>
            {complet ? `${nb} photos` : `${nb} photo${nb > 1 ? 's' : ''} sur ${PHOTOS_MIN} minimum`}
          </Text>
          <Text style={styles.info}>{PHOTOS_MAX} maximum</Text>
        </View>

        {/* ----- Grille : les photos, puis la case "Ajouter" ----- */}
        <View style={styles.grille}>
          {photos.map((photo) => (
            <View key={photo.id} style={[styles.vignette, { width: cote, height: cote }]}>
              {/* Image : affiche la photo à partir de son adresse (uri). Si le fichier n'existe pas, le fond gris reste. */}
              <Image source={{ uri: photo.uri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
              <View style={styles.etiquette}>
                <Ionicons name="camera-outline" size={18} color={couleurs.surface} />
                <Text style={styles.etiquetteTexte}>
                  {photo.type === 'AVANT' ? 'Avant' : 'Après'}, {heureDe(photo.horodatage)}
                </Text>
              </View>
            </View>
          ))}
          {!maximumAtteint && (
            <Pressable
              style={[styles.vignette, styles.ajouter, { width: cote, height: cote }]}
              onPress={prendrePhoto}
              disabled={enCours}
              accessibilityRole="button"
              accessibilityLabel="Ajouter une photo"
            >
              <Ionicons name="camera-outline" size={32} color={couleurs.flamme} />
              <Text style={styles.ajouterTexte}>Ajouter</Text>
            </Pressable>
          )}
        </View>

        <Text style={styles.info}>Les photos restent dans l'application, pas dans votre galerie.</Text>
      </ScrollView>

      {/* ----- Barre du bas ----- */}
      <View style={[styles.barreBas, { paddingBottom: insets.bottom + espace.l }]}>
        {/* Choix du type de la prochaine photo : deux boutons côte à côte, celui choisi est en orange */}
        <Text style={styles.libelleType}>Type de la prochaine photo</Text>
        <View style={styles.choixType}>
          {(['AVANT', 'APRES'] as const).map((type) => {
            const choisi = typeChoisi === type;
            return (
              <Pressable
                key={type}
                style={[styles.boutonType, choisi && styles.boutonTypeChoisi]}
                onPress={() => setTypeChoisi(type)}
                accessibilityRole="button"
                accessibilityState={{ selected: choisi }}
                accessibilityLabel={type === 'AVANT' ? 'Avant les travaux' : 'Après les travaux'}
              >
                <Text style={[styles.boutonTypeTexte, choisi && styles.boutonTypeTexteChoisi]}>
                  {type === 'AVANT' ? 'Avant' : 'Après'}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <BoutonPrincipal texte="Prendre une photo" icone="camera-outline" desactive={enCours || maximumAtteint} onPress={prendrePhoto} />
        {/* replace : le récapitulatif remplace cet écran, son retour mène donc à la fiche */}
        <Pressable
          style={styles.lien}
          onPress={() => router.replace(`/intervention/${id}/recapitulatif` as Href)}
          accessibilityRole="button"
        >
          <Text style={styles.lienTexte}>Continuer : récapitulatif</Text>
        </Pressable>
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
  defilement: { padding: espace.l, gap: espace.m },
  consigne: {
    ...typo.corps, color: couleurs.information, padding: espace.l, backgroundColor: '#E4ECF7', borderRadius: rayons.panneau,
  },
  erreur: { ...typo.corps, color: couleurs.rouge, padding: espace.m, backgroundColor: '#F8E4E2', borderRadius: rayons.interne },
  titreAvecInfo: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: espace.s },
  titreSection: { ...typo.titreSection, color: couleurs.encre },
  info: { ...typo.corps, color: couleurs.encreSecondaire },
  // flexWrap: 'wrap' : quand une ligne est pleine, les vignettes passent à la ligne suivante
  grille: { flexDirection: 'row', flexWrap: 'wrap', gap: espace.m },
  vignette: {
    borderRadius: rayons.panneau, overflow: 'hidden',
    backgroundColor: couleurs.separateur, justifyContent: 'flex-end',
  },
  etiquette: {
    flexDirection: 'row', alignItems: 'center', gap: espace.xs, padding: espace.s, backgroundColor: 'rgba(22, 32, 46, 0.7)',
  },
  etiquetteTexte: { ...typo.legende, color: couleurs.surface },
  ajouter: {
    alignItems: 'center', justifyContent: 'center', gap: espace.xs,
    backgroundColor: couleurs.surface, borderWidth: 2, borderStyle: 'dashed', borderColor: couleurs.flamme,
  },
  ajouterTexte: { ...typo.corpsFort, color: couleurs.flamme },
  barreBas: {
    gap: espace.s, paddingHorizontal: espace.l, paddingTop: espace.m,
    backgroundColor: couleurs.fond, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: couleurs.separateur,
  },
  libelleType: { ...typo.corpsFort, color: couleurs.encre },
  choixType: { flexDirection: 'row', gap: espace.m },
  boutonType: {
    flex: 1, minHeight: tailles.cibleMin, alignItems: 'center', justifyContent: 'center',
    borderRadius: rayons.panneau, borderWidth: 1, borderColor: couleurs.contour, backgroundColor: couleurs.surface,
  },
  boutonTypeChoisi: { backgroundColor: couleurs.flamme, borderColor: couleurs.flamme },
  boutonTypeTexte: { ...typo.corpsFort, color: couleurs.encre },
  boutonTypeTexteChoisi: { color: couleurs.surface },
  lien: { minHeight: tailles.cibleMin, alignItems: 'center', justifyContent: 'center' },
  lienTexte: { ...typo.corpsFort, color: couleurs.information, textDecorationLine: 'underline' },
});
