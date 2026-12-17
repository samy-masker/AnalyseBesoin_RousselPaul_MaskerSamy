// ============================================================
// ÉCRAN : SAISIE DU COMPTE RENDU (formulaire structuré, règle RG14)
// Adresse : /intervention/<identifiant>/compte-rendu
// Le fichier est dans le dossier "[id]" : l'identifiant de l'intervention est donc
// toujours dans l'adresse. Le texte est ENREGISTRÉ AUTOMATIQUEMENT quelques instants
// après la dernière frappe : le technicien n'a aucun bouton "Enregistrer" à chercher.
// ============================================================
import { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BoutonPrincipal } from '../../../components';
import {
  CHAMPS, champsVides, lireChamps, nbRemplis, versTexte,
} from '../../../features/interventions/compteRendu';
import type { ChampsCompteRendu, CleChamp } from '../../../features/interventions/compteRendu';
import { heureDe } from '../../../features/interventions/outils';
import { enregistrerCompteRendu, getClient, getIntervention } from '../../../services/intervention';
import { messageErreur } from '../../../services/helperReseau';
import { couleurs, espace, rayons, tailles, typo } from '../../../theme';

// Délai (en millisecondes) entre la dernière frappe et l'enregistrement.
const DELAI_ENREGISTREMENT_MS = 700;

export default function CompteRendu() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // MÉMOIRE DE L'ÉCRAN (useState)
  const [champs, setChamps] = useState<ChampsCompteRendu>(champsVides());
  const [pret, setPret] = useState(false);                  // vrai quand l'intervention est chargée
  const [titre, setTitre] = useState('');                   // "Client, motif" sous le titre
  const [statutSauvegarde, setStatutSauvegarde] = useState('');  // "Enregistré à 11:42", etc.
  const [erreur, setErreur] = useState<string | null>(null);

  // useRef : une "boîte" qui garde une valeur SANS redessiner l'écran quand elle change.
  // Ici : le dernier texte réellement enregistré (pour ne pas enregistrer deux fois la même chose).
  const dernierEnregistre = useRef('');

  // Au démarrage : on charge l'intervention et on remplit le formulaire avec le compte rendu existant.
  useEffect(() => {
    async function charger() {
      const intervention = await getIntervention(id);
      if (!intervention) return;
      const client = await getClient(intervention.clientId);
      const existants = lireChamps(intervention.compteRendu?.contenu);
      dernierEnregistre.current = versTexte(existants);
      setChamps(existants);
      setTitre(client ? `${client.nom}, ${intervention.motif.toLowerCase()}` : intervention.motif);
      if (intervention.compteRendu) {
        setStatutSauvegarde(`Enregistré à ${heureDe(intervention.compteRendu.dateModification)}`);
      }
      setPret(true);
    }
    // .catch : si le serveur ne répond pas, on affiche l'erreur au lieu de rester bloqué.
    charger().catch((e) => setErreur(messageErreur(e, 'Chargement impossible.')));
  }, [id]);

  // Envoie le texte au service de Paul (qui applique ses règles et renvoie ok ou une erreur).
  async function enregistrer(valeurs: ChampsCompteRendu) {
    const texte = versTexte(valeurs);
    if (texte === dernierEnregistre.current) return; // rien de nouveau
    setStatutSauvegarde('Enregistrement...');
    const resultat = await enregistrerCompteRendu(id, texte);
    if (resultat.ok) {
      dernierEnregistre.current = texte;
      setErreur(null);
      const date = resultat.intervention.compteRendu?.dateModification;
      setStatutSauvegarde(date ? `Enregistré à ${heureDe(date)}` : 'Enregistré');
    } else {
      setErreur(resultat.erreur); // message en français écrit par Paul, affiché tel quel
      setStatutSauvegarde('Non enregistré');
    }
  }

  // ENREGISTREMENT AUTOMATIQUE
  // useEffect se relance à chaque changement de "champs".
  // On lance un minuteur (setTimeout) ; si le technicien retape avant la fin,
  // la fonction renvoyée (clearTimeout) annule l'ancien minuteur : seul le dernier compte.
  useEffect(() => {
    if (!pret) return;
    const minuteur = setTimeout(() => enregistrer(champs), DELAI_ENREGISTREMENT_MS);
    return () => clearTimeout(minuteur);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [champs, pret]);

  // Si on quitte l'écran (flèche retour ou geste) avant la fin du minuteur,
  // on enregistre tout de suite. "ref" garde toujours la version la plus récente des champs.
  const champsRecents = useRef(champs);
  useEffect(() => {
    champsRecents.current = champs;
  }, [champs]);
  useEffect(() => {
    return () => {
      enregistrer(champsRecents.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Modifie un seul champ, en gardant les autres : { ...ancien, [cle]: valeur }.
  function changer(cle: CleChamp, valeur: string) {
    setChamps((ancien) => ({ ...ancien, [cle]: valeur }));
  }

  return (
    <KeyboardAvoidingView
      style={styles.ecran}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined} // remonte l'écran quand le clavier s'ouvre
    >
      {/* ----- Bandeau bleu nuit ----- */}
      <View style={[styles.entete, { paddingTop: insets.top }]}>
        <Pressable style={styles.retour} onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Retour">
          <Ionicons name="chevron-back" size={26} color={couleurs.surface} />
          <Text style={styles.retourTexte}>Intervention</Text>
        </Pressable>
        <Text style={styles.enteteSousTitre}>{titre}</Text>
        <Text style={styles.enteteTitre}>Compte rendu</Text>
        <Text style={styles.enteteSauvegarde}>
          {nbRemplis(champs)} sur {CHAMPS.length}{statutSauvegarde ? `, ${statutSauvegarde.toLowerCase()}` : ''}
        </Text>
      </View>

      {/* ----- Les 3 champs ----- */}
      <ScrollView contentContainerStyle={styles.defilement} keyboardShouldPersistTaps="handled">
        {erreur && <Text style={styles.erreur}>{erreur}</Text>}
        {/* .map : pour chaque champ de la liste CHAMPS, on dessine un bloc "libellé + zone de saisie" */}
        {CHAMPS.map((champ) => (
          <View key={champ.cle} style={styles.bloc}>
            <Text style={styles.libelle}>{champ.libelle}</Text>
            <TextInput
              style={styles.saisie}
              value={champs[champ.cle]}
              onChangeText={(texte) => changer(champ.cle, texte)}
              placeholder={champ.aide}
              placeholderTextColor={couleurs.encreSecondaire}
              multiline                // plusieurs lignes
              textAlignVertical="top"  // le texte commence en haut (Android)
              editable={pret}
              accessibilityLabel={champ.libelle}
            />
          </View>
        ))}
      </ScrollView>

      {/* ----- Barre du bas ----- */}
      <View style={[styles.barreBas, { paddingBottom: insets.bottom + espace.l }]}>
        <BoutonPrincipal texte="Terminé" icone="checkmark" onPress={() => router.back()} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: couleurs.fond },
  entete: { backgroundColor: couleurs.bleuNuit, paddingHorizontal: espace.l, paddingBottom: espace.l },
  retour: { flexDirection: 'row', alignItems: 'center', minHeight: tailles.cibleMin, alignSelf: 'flex-start' },
  retourTexte: { ...typo.titreBarre, color: couleurs.surface },
  enteteSousTitre: { ...typo.corps, color: couleurs.texteSecondaireSurNuit, marginTop: espace.xs },
  enteteTitre: { ...typo.nomClient, color: couleurs.surface },
  enteteSauvegarde: { ...typo.corps, color: couleurs.texteSecondaireSurNuit, marginTop: espace.xs },
  defilement: { padding: espace.l, gap: espace.l },
  erreur: { ...typo.corps, color: couleurs.rouge, padding: espace.m, backgroundColor: '#F8E4E2', borderRadius: rayons.interne },
  bloc: { gap: espace.s },
  libelle: { ...typo.titreSection, color: couleurs.encre },
  saisie: {
    ...typo.corps, color: couleurs.encre, minHeight: 120, padding: espace.m,
    backgroundColor: couleurs.surface, borderRadius: rayons.panneau, borderWidth: 1, borderColor: couleurs.contour,
  },
  barreBas: {
    paddingHorizontal: espace.l, paddingTop: espace.m,
    backgroundColor: couleurs.fond, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: couleurs.separateur,
  },
});
