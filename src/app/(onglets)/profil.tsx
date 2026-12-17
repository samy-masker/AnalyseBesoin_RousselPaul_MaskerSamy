// ============================================================
// ÉCRAN PROFIL (maquette 17) : qui est connecté, infos de session
// et bouton "Se déconnecter".
// ============================================================
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BoutonSecondaire, EnteteAppli } from '../../components';
// Outils hors ligne de Paul : état du réseau et file des actions à envoyer.
import { useEtatReseau, useFileSynchro } from '../../offline';
import {
  definirTechnicien, getHeureConnexion, getInitiales, getNomComplet,
} from '../../features/session/session';
import { seDeconnecter } from '../../services/auth';
import { messageErreur } from '../../services/helperReseau';
import { couleurs, espace, rayons, statuts, typo } from '../../theme';

// La fonction du technicien n'existe pas dans le modèle de données de Paul : texte fixe pour l'instant.
const FONCTION = 'Technicien chauffagiste';
const DECONNEXION_AUTO = 'Après 7 jours sans utilisation';

// Date de connexion -> "Ce matin, 07:52" ou "Aujourd'hui, 14:37".
function libelleConnexion(date: Date | null): string {
  if (!date) return '';
  // padStart(2, '0') : complète avec un zéro devant ("7" -> "07")
  const heure = String(date.getHours()).padStart(2, '0') + ':' + String(date.getMinutes()).padStart(2, '0');
  return (date.getHours() < 12 ? 'Ce matin, ' : "Aujourd'hui, ") + heure;
}

// Une ligne du bloc "Session" : un petit libellé gris et la valeur en dessous.
function LigneSession({ libelle, valeur, dernier = false }: { libelle: string; valeur: string; dernier?: boolean }) {
  return (
    <View style={[styles.ligne, !dernier && styles.ligneTrait]}>
      <Text style={styles.ligneLibelle}>{libelle}</Text>
      <Text style={styles.ligneValeur}>{valeur}</Text>
    </View>
  );
}

export default function Profil() {
  const insets = useSafeAreaInsets(); // marge pour l'encoche du téléphone
  const router = useRouter();

  // MÉMOIRE DE L'ÉCRAN (useState)
  const [message, setMessage] = useState<string | null>(null); // erreur affichée en rouge
  const [enCours, setEnCours] = useState(false);               // vrai pendant la déconnexion

  // Vraies valeurs : le réseau et la file de synchronisation (on compte aussi les actions en erreur).
  const horsLigne = useEtatReseau() === 'HORS_LIGNE';
  const synchro = useFileSynchro();
  const actions = synchro.enAttente + synchro.erreurs + (synchro.enCours ? 1 : 0);
  const bloque = actions > 0; // des actions attendent : on ne peut pas se déconnecter (sinon on les perdrait)
  const pluriel = actions > 1 ? 's' : '';
  // Constants.expoConfig : le contenu de app.json. "?." et "??" : valeur de secours si absent.
  const version = Constants.expoConfig?.version ?? '';

  // Déconnexion : on efface le jeton (service de Paul), puis la session, puis retour à la connexion.
  async function deconnecter() {
    setEnCours(true);
    setMessage(null);
    try {
      await seDeconnecter();
      definirTechnicien(null);
      router.replace('/connexion'); // "replace" : pas de retour possible vers le profil
    } catch (erreur) {
      setMessage(messageErreur(erreur, 'Déconnexion impossible.'));
      setEnCours(false);
    }
  }

  return (
    <View style={styles.ecran}>
      {/* Bandeau bleu nuit : barre commune + état du réseau */}
      <View style={[styles.entete, { paddingTop: insets.top }]}>
        <EnteteAppli titre="Profil" />
        {(horsLigne || bloque) && (
          <Text style={styles.reseau}>
            {horsLigne && <Text style={styles.horsLigneMot}>Hors ligne  </Text>}
            {bloque ? `${actions} action${pluriel} à synchroniser` : 'vos données sont enregistrées'}
          </Text>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.contenu}>
        {/* Carte du technicien */}
        <View style={styles.carte}>
          <View style={styles.avatar}>
            <Text style={styles.avatarTexte}>{getInitiales()}</Text>
          </View>
          <View style={styles.identite}>
            <Text style={styles.nom}>{getNomComplet()}</Text>
            <Text style={styles.fonction}>{FONCTION}</Text>
          </View>
        </View>

        {/* Bloc Session */}
        <Text style={styles.titreSection}>Session</Text>
        <View style={styles.panneau}>
          <LigneSession libelle="Connecté depuis" valeur={libelleConnexion(getHeureConnexion())} />
          <LigneSession libelle="Déconnexion automatique" valeur={DECONNEXION_AUTO} />
          <LigneSession libelle="Version" valeur={version} dernier />
        </View>

        {/* Avertissement : s'affiche seulement s'il reste des actions à envoyer */}
        {bloque && (
          <View style={styles.alerte}>
            <Text style={styles.alerteTexte}>
              Déconnexion impossible : {actions} action{pluriel} {actions > 1 ? 'attendent' : 'attend'} la synchronisation.
            </Text>
          </View>
        )}

        {message && <Text style={styles.erreur}>{message}</Text>}

        <BoutonSecondaire
          texte="Se déconnecter"
          icone="log-out-outline"
          onPress={deconnecter}
          desactive={bloque || enCours}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: couleurs.fond },
  entete: { backgroundColor: couleurs.bleuNuit, paddingHorizontal: espace.l, paddingBottom: espace.m },
  reseau: { ...typo.corps, color: couleurs.texteSecondaireSurNuit, marginTop: espace.s },
  horsLigneMot: { ...typo.corpsFort, color: couleurs.ambreClair },

  contenu: { padding: espace.l, gap: espace.l, paddingBottom: espace.xxxl },

  carte: {
    flexDirection: 'row', alignItems: 'center', gap: espace.l,
    padding: espace.l, backgroundColor: couleurs.surface, borderRadius: rayons.panneau,
  },
  avatar: {
    width: 64, height: 64, borderRadius: 32, // rayon = moitié de la taille : cercle parfait
    backgroundColor: couleurs.bleuNuit, alignItems: 'center', justifyContent: 'center',
  },
  avatarTexte: { ...typo.titreSection, color: couleurs.surface },
  identite: { flex: 1, gap: espace.xs },
  nom: { ...typo.titreSection, color: couleurs.encre },
  fonction: { ...typo.corps, color: couleurs.encreSecondaire },

  titreSection: { ...typo.titreSection, color: couleurs.encre, marginTop: espace.s },
  panneau: { backgroundColor: couleurs.surface, borderRadius: rayons.panneau, overflow: 'hidden' },
  ligne: { paddingHorizontal: espace.l, paddingVertical: espace.m, gap: espace.xs },
  ligneTrait: { borderBottomWidth: 1, borderBottomColor: couleurs.separateur },
  ligneLibelle: { ...typo.legende, color: couleurs.encreSecondaire },
  ligneValeur: { ...typo.corpsFort, color: couleurs.encre },

  alerte: { padding: espace.l, backgroundColor: statuts.CLIENT_ABSENT.fond, borderRadius: rayons.panneau },
  alerteTexte: { ...typo.corpsFort, color: statuts.CLIENT_ABSENT.couleur },
  erreur: { ...typo.corps, color: couleurs.rouge },
});
