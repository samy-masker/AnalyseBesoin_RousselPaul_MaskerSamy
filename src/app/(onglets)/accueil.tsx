// ============================================================
// ÉCRAN 01 : ACCUEIL
// Montre l'avancement de la journée, l'intervention en cours et la liste du jour.
// Si le technicien n'a aucune intervention : écran 18 (état vide).
// Les données sont fausses pour l'instant (voir features/accueil/donneesTest.ts).
// ============================================================
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BoutonPrincipal, BoutonSecondaire, EnteteAppli, LigneIntervention } from '../../components';
import { AnneauProgression } from '../../features/accueil/AnneauProgression';
import {
  FIN_PREVUE_TEST,
  HORS_LIGNE_TEST,
  INTERVENTIONS_TEST,
} from '../../features/accueil/donneesTest';
import { couleurs, espace, rayons, statuts, typo } from '../../theme';
import type { StatutCle } from '../../theme';

// Les statuts qui veulent dire "le technicien travaille dessus en ce moment".
const STATUTS_EN_COURS: StatutCle[] = ['EN_ROUTE', 'SUR_PLACE', 'CHANTIER_EN_COURS'];
// Les statuts qui veulent dire "c'est fini" (compté dans "traitées").
const STATUTS_TRAITES: StatutCle[] = ['TERMINEE', 'CLIENT_ABSENT'];

export default function Accueil() {
  const insets = useSafeAreaInsets(); // marge pour l'encoche du téléphone
  const interventions = INTERVENTIONS_TEST;

  // ---------- ÉTAT VIDE (écran 18) ----------
  if (interventions.length === 0) {
    return (
      <View style={styles.ecran}>
        <View style={[styles.entete, { paddingTop: insets.top }]}>
          <EnteteAppli titre="Thermia Terrain" />
        </View>
        <View style={styles.vide}>
          <Ionicons name="calendar-outline" size={64} color={couleurs.encreSecondaire} />
          <Text style={styles.videTitre}>Aucune intervention aujourd'hui</Text>
          <Text style={styles.videTexte}>Votre planificateur ne vous a rien attribué pour le moment.</Text>
          {/* À FAIRE : relancer le chargement des interventions (contrat de Paul) */}
          <BoutonSecondaire texte="Actualiser" icone="sync" onPress={() => {}} />
        </View>
      </View>
    );
  }

  // ---------- CALCULS À PARTIR DE LA LISTE ----------
  // .filter() garde seulement les éléments qui répondent "oui" à la condition.
  // .length donne le nombre d'éléments restants.
  const traitees = interventions.filter((i) => STATUTS_TRAITES.includes(i.statut)).length;
  const enCours = interventions.filter((i) => STATUTS_EN_COURS.includes(i.statut)).length;
  const aVenir = interventions.filter((i) => i.statut === 'PLANIFIEE').length;
  // .find() renvoie le premier élément qui répond "oui" (ou undefined s'il n'y en a aucun)
  const interventionActive = interventions.find((i) => STATUTS_EN_COURS.includes(i.statut));

  // Date du jour en français, ex. "vendredi 11 décembre", avec une majuscule au début.
  const dateBrute = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  const date = dateBrute.charAt(0).toUpperCase() + dateBrute.slice(1);

  return (
    <View style={styles.ecran}>
      <ScrollView contentContainerStyle={styles.defilement}>
        {/* ----- Bandeau bleu nuit : barre, mode hors ligne, avancement ----- */}
        <View style={[styles.entete, { paddingTop: insets.top, paddingBottom: 64 }]}>
          <EnteteAppli titre="Thermia Terrain" />

          {HORS_LIGNE_TEST && (
            <Text style={styles.horsLigne}>
              <Text style={styles.horsLigneMot}>Hors ligne</Text>  vos données sont enregistrées
            </Text>
          )}

          <View style={styles.avancement}>
            <AnneauProgression traitees={traitees} total={interventions.length} />
            <View style={styles.resume}>
              <Text style={styles.date}>{date}</Text>
              <Text style={styles.resumeLigne}>
                <Text style={styles.resumeChiffre}>{enCours}</Text> intervention en cours
              </Text>
              <Text style={styles.resumeLigne}>
                <Text style={styles.resumeChiffre}>{aVenir}</Text> à venir
              </Text>
              <Text style={styles.resumeLigne}>Fin prévue vers {FIN_PREVUE_TEST}</Text>
            </View>
          </View>
        </View>

        {/* ----- Carte de l'intervention en cours (seulement s'il y en a une) ----- */}
        {interventionActive && (
          <View style={styles.carte}>
            <View style={styles.carteHaut}>
              <Text style={styles.carteEtat}>
                {/* statuts[...].libelle donne "Sur place" ; .toLowerCase() le met en minuscules */}
                En cours, {statuts[interventionActive.statut].libelle.toLowerCase()} depuis {interventionActive.depuisHeure}
              </Text>
              <Text style={styles.carteHeure}>{interventionActive.heure}</Text>
            </View>
            <Text style={styles.carteClient}>{interventionActive.client}</Text>
            <Text style={styles.carteTitre}>{interventionActive.titre}</Text>
            {/* À FAIRE : ouvrir la fiche de l'intervention (écrans 03 à 05) */}
            <BoutonPrincipal texte="Reprendre l'intervention" icone="play-outline" onPress={() => {}} />
          </View>
        )}

        {/* ----- Liste des interventions du jour ----- */}
        <View style={styles.enteteListe}>
          <Text style={styles.titreListe}>Interventions du jour</Text>
          <Text style={styles.compteur}>{interventions.length}</Text>
        </View>
        <View style={styles.liste}>
          {/* .map() crée une ligne pour chaque intervention. "key" est obligatoire dans une liste. */}
          {interventions.map((i) => (
            <LigneIntervention
              key={i.id}
              heure={i.heure}
              titre={i.titre}
              client={i.client}
              ville={i.ville}
              statut={i.statut}
              onPress={() => {}} // À FAIRE : ouvrir la fiche de cette intervention
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

// STYLES (rappels : flexDirection 'row' = côte à côte, gap = espace entre éléments,
// padding = marge intérieure, margin = marge extérieure, flex: 1 = prend la place restante)
const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: couleurs.fond },
  defilement: { paddingBottom: espace.xxxl },

  // Bandeau bleu nuit
  entete: { backgroundColor: couleurs.bleuNuit, paddingHorizontal: espace.l },

  horsLigne: { ...typo.corps, color: couleurs.texteSecondaireSurNuit, marginTop: espace.s },
  horsLigneMot: { ...typo.corpsFort, color: couleurs.ambreClair },

  avancement: { flexDirection: 'row', alignItems: 'center', gap: espace.xl, marginTop: espace.xl },
  resume: { flex: 1, gap: espace.xs },
  date: { ...typo.titreSection, color: couleurs.surface },
  resumeLigne: { ...typo.corps, color: couleurs.surface },
  resumeChiffre: { ...typo.corpsFort, color: couleurs.flammeClair },

  // Carte "en cours" : marge négative en haut = elle chevauche le bandeau bleu
  carte: {
    marginTop: -40, marginHorizontal: espace.l, padding: espace.l, gap: espace.xs,
    backgroundColor: couleurs.surface, borderRadius: rayons.panneau,
  },
  carteHaut: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  carteEtat: { ...typo.corpsFort, flex: 1, color: couleurs.flamme },
  carteHeure: { ...typo.titreSection, color: couleurs.flamme },
  carteClient: { ...typo.nomClient, color: couleurs.encre },
  carteTitre: { ...typo.corps, color: couleurs.encreSecondaire, marginBottom: espace.m },

  // Liste du jour
  enteteListe: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginHorizontal: espace.l, marginTop: espace.xxl, marginBottom: espace.s,
  },
  titreListe: { ...typo.titreSection, color: couleurs.encre },
  compteur: { ...typo.corpsFort, color: couleurs.encreSecondaire },
  // overflow 'hidden' : les coins arrondis du panneau coupent les lignes à l'intérieur
  liste: { marginHorizontal: espace.l, borderRadius: rayons.panneau, overflow: 'hidden' },

  // État vide (écran 18)
  vide: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: espace.m, paddingHorizontal: espace.xxl },
  videTitre: { ...typo.titreSection, color: couleurs.encre, textAlign: 'center' },
  videTexte: { ...typo.corps, color: couleurs.encreSecondaire, textAlign: 'center', marginBottom: espace.s },
});
