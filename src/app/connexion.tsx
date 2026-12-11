// ÉCRAN 16 : CONNEXION
// Le technicien saisit son identifiant et son mot de passe.
// Pour l'instant la vérification est un simple contrôle "champs remplis" ;
// elle sera branchée sur la fonction de connexion de Paul (src/services/auth.ts).
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BoutonPrincipal } from '../components';
import { couleurs, espace, rayons, tailles, typo } from '../theme';

export default function Connexion() {
  const router = useRouter();                  // sert à changer d'écran
  const insets = useSafeAreaInsets();          // marges à respecter (encoche, barre d'état)

  // "useState" mémorise ce que l'utilisateur tape. Quand la valeur change, l'écran se redessine.
  const [identifiant, setIdentifiant] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [erreur, setErreur] = useState<string | null>(null);

  function seConnecter() {
    if (identifiant.trim() === '' || motDePasse === '') {
      // message explicite sous les champs (design.md 8.12)
      setErreur('Saisissez votre identifiant et votre mot de passe.');
      return;
    }
    setErreur(null);
    // À FAIRE : appeler la connexion de Paul. En attendant, on entre directement.
    router.replace('/accueil'); // "replace" : pas de retour possible vers la connexion
  }

  return (
    <KeyboardAvoidingView style={styles.ecran} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.contenu}>
        {/* Bandeau bleu nuit avec le nom de l'appli */}
        <View style={[styles.entete, { paddingTop: insets.top + 80 }]}>
          <Text style={styles.titre}>Thermia Terrain</Text>
          <Text style={styles.sousTitre}>Vos interventions, même sans réseau.</Text>
        </View>

        {/* Panneau blanc qui chevauche le bandeau (marge négative) */}
        <View style={styles.panneau}>
          <Text style={styles.etiquette}>Identifiant</Text>
          <TextInput
            style={styles.champ}
            value={identifiant}
            onChangeText={setIdentifiant}
            autoCapitalize="none"
            autoCorrect={false}
            accessibilityLabel="Identifiant"
          />

          <Text style={styles.etiquette}>Mot de passe</Text>
          <TextInput
            style={styles.champ}
            value={motDePasse}
            onChangeText={setMotDePasse}
            secureTextEntry
            autoCapitalize="none"
            accessibilityLabel="Mot de passe"
          />

          {erreur && <Text style={styles.erreur}>{erreur}</Text>}

          <BoutonPrincipal texte="Se connecter" icone="arrow-forward" onPress={seConnecter} />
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
    marginTop: -80,                  // remonte le panneau sur le bandeau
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
