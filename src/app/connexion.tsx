// ============================================================
// ÉCRAN 16 : CONNEXION
// Le technicien saisit son identifiant et son mot de passe.
// La vérification est faite par le service de Paul (src/services/auth.ts).
// ============================================================
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BoutonPrincipal } from '../components';
import { definirTechnicien } from '../features/session/session';
import { seConnecter } from '../services/auth';
import { couleurs, espace, rayons, tailles, typo } from '../theme';

export default function Connexion() {
  // Les fonctions qui commencent par "use" s'appellent des "hooks" : ils donnent à un composant
  // des pouvoirs en plus. Ils s'écrivent toujours tout en haut de la fonction.
  const router = useRouter();         // permet de changer d'écran : router.replace('/accueil')
  const insets = useSafeAreaInsets(); // marges à respecter (encoche, barre d'état du téléphone)

  // ÉTAT : "useState" mémorise une valeur qui peut changer. Il renvoie deux choses :
  //   1) la valeur actuelle (identifiant), 2) une fonction pour la modifier (setIdentifiant).
  // Quand on modifie la valeur, React redessine l'écran automatiquement.
  const [identifiant, setIdentifiant] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  // "string | null" : soit un texte (message d'erreur), soit rien (null = pas d'erreur).
  const [erreur, setErreur] = useState<string | null>(null);

  // Vrai pendant que la connexion est en cours (le bouton est alors grisé : pas de double appui).
  const [enCours, setEnCours] = useState(false);

  // Cette fonction est appelée quand on appuie sur "Se connecter".
  // "async" : elle peut ATTENDRE une réponse (ici, celle du service de Paul) avec "await".
  async function validerConnexion() {
    setEnCours(true);
    setErreur(null);
    // On appelle le service de Paul (src/services/auth.ts). Il vérifie les champs
    // et renvoie soit { ok: true, technicien }, soit { ok: false, erreur }.
    const resultat = await seConnecter(identifiant, motDePasse);
    setEnCours(false);

    if (!resultat.ok) {
      setErreur(resultat.erreur); // message en français écrit par Paul, affiché tel quel
      return; // on s'arrête là, on ne change pas d'écran
    }
    definirTechnicien(resultat.technicien); // on retient qui est connecté
    router.replace('/accueil'); // "replace" : pas de retour possible vers la connexion
  }

  return (
    // KeyboardAvoidingView : remonte le contenu quand le clavier s'ouvre (sur iPhone)
    <KeyboardAvoidingView style={styles.ecran} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {/* ScrollView : permet de faire défiler l'écran si le contenu est plus grand que l'écran */}
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.contenu}>
        {/* Bandeau bleu nuit avec le nom de l'appli. Le padding du haut s'adapte à l'encoche. */}
        <View style={[styles.entete, { paddingTop: insets.top + 80 }]}>
          <Text style={styles.titre}>Thermia Terrain</Text>
          <Text style={styles.sousTitre}>Vos interventions, même sans réseau.</Text>
        </View>

        {/* Panneau blanc qui chevauche le bandeau (grâce à une marge négative, voir les styles) */}
        <View style={styles.panneau}>
          <Text style={styles.etiquette}>Identifiant</Text>
          <TextInput
            style={styles.champ}
            value={identifiant}               // ce qui est affiché dans le champ
            onChangeText={setIdentifiant}     // appelé à chaque lettre tapée : met à jour l'état
            autoCapitalize="none"             // pas de majuscule automatique
            autoCorrect={false}               // pas de correction automatique
            accessibilityLabel="Identifiant"
          />

          <Text style={styles.etiquette}>Mot de passe</Text>
          <TextInput
            style={styles.champ}
            value={motDePasse}
            onChangeText={setMotDePasse}
            secureTextEntry                   // affiche des points au lieu des lettres
            autoCapitalize="none"
            accessibilityLabel="Mot de passe"
          />

          {/* "erreur && ..." : le texte n'est affiché que si erreur contient un message */}
          {erreur && <Text style={styles.erreur}>{erreur}</Text>}

          <BoutonPrincipal texte="Se connecter" icone="arrow-forward" onPress={validerConnexion} desactive={enCours} />
        </View>

        <Text style={styles.note}>Vous restez connecté toute la journée, même sans réseau.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// STYLES : l'apparence de l'écran. Rappels :
// "flex: 1" = prend toute la place disponible ; "flexDirection: 'row'" = éléments côte à côte ;
// "gap" = espace entre éléments ; "padding" = marge à l'intérieur ; "margin" = marge à l'extérieur.
const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: couleurs.fond },
  contenu: { flexGrow: 1 },
  entete: {
    backgroundColor: couleurs.bleuNuit,
    alignItems: 'center',
    paddingBottom: 130,
    paddingHorizontal: espace.xl,
  },
  titre: { ...typo.chiffreCle, color: couleurs.surface, textAlign: 'center' },
  sousTitre: { ...typo.corps, color: couleurs.texteSecondaireSurNuit, marginTop: espace.s, textAlign: 'center' },
  panneau: {
    marginTop: -80,                  // marge négative : remonte le panneau sur le bandeau
    marginHorizontal: espace.l,
    padding: espace.l,
    gap: espace.s,
    backgroundColor: couleurs.surface,
    borderRadius: rayons.panneau,
  },
  etiquette: { ...typo.corpsFort, color: couleurs.encre, marginTop: espace.s },
  champ: {
    minHeight: tailles.cibleMin + 4,
    paddingHorizontal: espace.l,
    borderWidth: 1.5,
    borderColor: couleurs.contour,
    borderRadius: rayons.interne,
    backgroundColor: couleurs.surface,
    ...typo.corps,
    color: couleurs.encre,
  },
  erreur: { ...typo.legende, color: couleurs.rouge, marginTop: espace.xs },
  note: { ...typo.legende, color: couleurs.encreSecondaire, textAlign: 'center', margin: espace.xl },
});
