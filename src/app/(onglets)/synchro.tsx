import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BoutonPrincipal, EnteteAppli } from '../../components';
import {
  libelleAction,
  relancerSynchro,
  useEtatReseau,
  useFileSynchro,
} from '../../offline';
import { messageErreur } from '../../services/helperReseau';
import { couleurs, espace, rayons, typo } from '../../theme';
import type { ActionEnAttente, EtatAction } from '../../types';

function libelleEtat(etat: EtatAction): string {
  switch (etat) {
    case 'EN_ATTENTE':
      return 'À envoyer';
    case 'EN_COURS':
      return 'En cours';
    case 'ENVOYE':
      return 'Envoyée';
    case 'ERREUR':
      return 'Échec';
  }
}

function couleurEtat(etat: EtatAction): string {
  switch (etat) {
    case 'EN_ATTENTE':
    case 'EN_COURS':
      return couleurs.information;
    case 'ENVOYE':
      return couleurs.vert;
    case 'ERREUR':
      return couleurs.rouge;
  }
}

function ActionSynchro({ action }: { action: ActionEnAttente }) {
  const couleur = couleurEtat(action.etat);
  return (
    <View style={styles.action}>
      <View style={styles.actionTexte}>
        <Text style={styles.actionTitre}>{libelleAction(action)}</Text>
        <Text style={styles.actionDate}>
          {new Date(action.horodatage).toLocaleString()}
        </Text>
      </View>
      <Text style={[styles.actionEtat, { color: couleur }]}>
        {libelleEtat(action.etat)}
      </Text>
    </View>
  );
}

export default function Ecran() {
  const insets = useSafeAreaInsets();
  const etatReseau = useEtatReseau();
  const { actions, enAttente, enCours, erreurs } = useFileSynchro();
  const [relanceEnCours, setRelanceEnCours] = useState(false);
  const [erreurRelance, setErreurRelance] = useState<string | null>(null);

  const actionsEnCours = actions.filter(
    (action) =>
      action.etat === 'EN_ATTENTE' ||
      action.etat === 'EN_COURS' ||
      action.etat === 'ERREUR'
  ).length;
  const enLigne = etatReseau === 'EN_LIGNE';
  const boutonDesactive =
    !enLigne || relanceEnCours || actionsEnCours === 0;

  async function lancerSynchronisation() {
    setErreurRelance(null);
    setRelanceEnCours(true);
    try {
      await relancerSynchro();
    } catch (erreur) {
      setErreurRelance(
        messageErreur(erreur, 'La synchronisation n’a pas pu démarrer.')
      );
    } finally {
      setRelanceEnCours(false);
    }
  }

  return (
    <View style={styles.ecran}>
      <View
        style={[
          styles.entete,
          { paddingTop: insets.top + espace.s },
        ]}
      >
        <EnteteAppli titre="Synchronisation" />
        <View style={styles.reseau}>
          <Ionicons
            name={enLigne ? 'cloud-done-outline' : 'cloud-offline-outline'}
            size={20}
            color={couleurs.surface}
          />
          <Text style={styles.reseauTexte}>
            {enLigne ? 'Connecté' : 'Hors ligne'}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.contenu,
          { paddingBottom: insets.bottom + espace.xxl },
        ]}
      >
        <View style={styles.resume}>
          <View style={styles.resumeItem}>
            <Text style={styles.resumeNombre}>{enAttente}</Text>
            <Text style={styles.resumeLibelle}>À envoyer</Text>
          </View>
          <View style={styles.separateur} />
          <View style={styles.resumeItem}>
            <Text style={[styles.resumeNombre, erreurs > 0 && styles.nombreErreur]}>
              {erreurs}
            </Text>
            <Text style={styles.resumeLibelle}>En erreur</Text>
          </View>
          <View style={styles.separateur} />
          <View style={styles.resumeItem}>
            <Text style={styles.resumeNombre}>{enCours ? 1 : 0}</Text>
            <Text style={styles.resumeLibelle}>En cours</Text>
          </View>
        </View>

        <View style={styles.message}>
          <Ionicons
            name={enLigne ? 'information-circle-outline' : 'cloud-offline-outline'}
            size={22}
            color={enLigne ? couleurs.information : couleurs.rouge}
          />
          <Text style={styles.messageTexte}>
            {!enLigne
              ? 'Les actions restent enregistrées sur ce téléphone. Elles seront envoyées au retour du réseau.'
              : erreurs > 0
                ? 'Certaines actions n’ont pas été envoyées. Vérifie la connexion à l’API puis réessaie.'
                : relanceEnCours || enCours
                  ? 'La synchronisation des actions est en cours.'
                  : actionsEnCours > 0
                    ? 'Des actions attendent leur envoi.'
                    : 'Toutes les actions enregistrées sont synchronisées.'}
          </Text>
        </View>

        {erreurRelance && (
          <Text accessibilityRole="alert" style={styles.erreur}>
            {erreurRelance}
          </Text>
        )}

        <BoutonPrincipal
          texte={
            relanceEnCours
              ? 'Synchronisation...'
              : erreurs > 0
                ? 'Réessayer'
                : 'Synchroniser maintenant'
          }
          icone="sync"
          onPress={() => void lancerSynchronisation()}
          desactive={boutonDesactive}
        />

        <View style={styles.section}>
          <Text style={styles.titreSection}>File de synchronisation</Text>
          {actions.length === 0 ? (
            <View style={styles.vide}>
              <Ionicons
                name="checkmark-circle-outline"
                size={32}
                color={couleurs.vert}
              />
              <Text style={styles.videTexte}>Aucune action dans la file.</Text>
            </View>
          ) : (
            <View style={styles.liste}>
              {actions.map((action) => (
                <ActionSynchro key={action.id} action={action} />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: couleurs.fond },
  entete: {
    paddingHorizontal: espace.l,
    paddingBottom: espace.m,
    backgroundColor: couleurs.bleuNuit,
  },
  reseau: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espace.s,
    marginTop: espace.s,
  },
  reseauTexte: { ...typo.corpsFort, color: couleurs.surface },
  contenu: { padding: espace.l, gap: espace.l },
  resume: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: espace.l,
    backgroundColor: couleurs.surface,
    borderRadius: rayons.panneau,
  },
  resumeItem: { alignItems: 'center', flex: 1 },
  resumeNombre: { ...typo.chiffreCle, color: couleurs.encre },
  nombreErreur: { color: couleurs.rouge },
  resumeLibelle: { ...typo.legende, color: couleurs.encreSecondaire },
  separateur: { width: 1, height: 40, backgroundColor: couleurs.separateur },
  message: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espace.s,
    padding: espace.m,
    backgroundColor: couleurs.surface,
    borderRadius: rayons.interne,
  },
  messageTexte: { ...typo.corps, color: couleurs.encre, flex: 1 },
  erreur: {
    ...typo.corps,
    color: couleurs.rouge,
    padding: espace.m,
    backgroundColor: '#F8E4E2',
    borderRadius: rayons.interne,
  },
  section: { gap: espace.s },
  titreSection: { ...typo.titreSection, color: couleurs.encre },
  liste: {
    backgroundColor: couleurs.surface,
    borderRadius: rayons.panneau,
    paddingHorizontal: espace.m,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espace.s,
    minHeight: 64,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: couleurs.separateur,
  },
  actionTexte: { flex: 1, gap: espace.xs },
  actionTitre: { ...typo.corpsFort, color: couleurs.encre },
  actionDate: { ...typo.legende, color: couleurs.encreSecondaire },
  actionEtat: { ...typo.legende, fontWeight: '600' },
  vide: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espace.s,
    minHeight: 64,
    padding: espace.m,
    backgroundColor: couleurs.surface,
    borderRadius: rayons.panneau,
  },
  videTexte: { ...typo.corps, color: couleurs.encreSecondaire },
});
