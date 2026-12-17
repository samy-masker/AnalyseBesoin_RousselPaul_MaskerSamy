// ============================================================
// ÉCRAN 01 : ACCUEIL (+ états 18 "aucune intervention", 19 "chargement", 20 "erreur")
// Montre l'avancement de la journée, l'intervention en cours et la liste du jour.
// Les interventions viennent du service de Paul, via le hook useInterventionsDuJour.
// ============================================================
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BoutonPrincipal, BoutonSecondaire, EnteteAppli, LigneIntervention } from '../../components';
import { AnneauProgression } from '../../features/accueil/AnneauProgression';
import { useEtatReseau } from '../../offline';
import { debutDe, depuisDe, enHeure, enMinutes, estChantier, finDe } from '../../features/interventions/outils';
import { useInterventionsDuJour } from '../../features/interventions/useInterventionsDuJour';
import { useOuvrirFiche } from '../../features/interventions/navigation';
import { couleurs, espace, rayons, statuts, typo } from '../../theme';
import type { StatutCle } from '../../theme';

// Les statuts qui veulent dire "le technicien travaille dessus en ce moment".
const STATUTS_EN_COURS: StatutCle[] = ['EN_ROUTE', 'SUR_PLACE', 'CHANTIER_EN_COURS'];
// Les statuts qui veulent dire "c'est fini" (compté dans "traitées").
const STATUTS_TRAITES: StatutCle[] = ['TERMINEE', 'CLIENT_ABSENT'];

// ---------- BANDEAU BLEU NUIT DU HAUT ----------
// "children" = tout ce qu'on écrit ENTRE les balises <BandeauHaut> ... </BandeauHaut>.
function BandeauHaut({ children, grand = false }: { children?: ReactNode; grand?: boolean }) {
  const insets = useSafeAreaInsets(); // marge pour l'encoche du téléphone
  return (
    <View style={[styles.entete, { paddingTop: insets.top }, grand && styles.enteteGrand]}>
      <EnteteAppli titre="Thermia Terrain" />
      {children}
    </View>
  );
}

// ---------- ÉTAT 19 : CHARGEMENT ----------
// Des "squelettes" gris : des formes qui annoncent la liste en attendant les vraies données.
function Chargement() {
  return (
    <View style={styles.ecran}>
      <BandeauHaut />
      <View style={styles.squelettes}>
        <View style={styles.squeletteTitre} />
        <View style={styles.liste}>
          {/* [1, 2, 3, 4, 5].map(...) : on répète 5 fois la même ligne grise */}
          {[1, 2, 3, 4, 5].map((n) => (
            <View key={n} style={styles.squeletteLigne}>
              <View style={[styles.bloc, { width: 50 }]} />
              <View style={{ flex: 1, gap: espace.xs }}>
                <View style={[styles.bloc, { width: '70%' }]} />
                <View style={[styles.bloc, { width: '45%', height: 10 }]} />
              </View>
              <View style={[styles.bloc, { width: 80 }]} />
            </View>
          ))}
        </View>
        <Text style={styles.chargementTexte}>Chargement de votre journée...</Text>
      </View>
    </View>
  );
}

// ---------- ÉTAT 20 : ERREUR ----------
function Erreur({ onReessayer }: { onReessayer: () => void }) {
  return (
    <View style={styles.ecran}>
      <BandeauHaut>
        <Text style={styles.horsLigne}>
          <Text style={styles.horsLigneMot}>Hors ligne</Text>  aucune donnée sur le téléphone
        </Text>
      </BandeauHaut>
      <View style={styles.contenuErreur}>
        <View style={styles.carteErreur}>
          <Text style={styles.erreurTitre}>Impossible de charger votre journée</Text>
          <Text style={styles.erreurTexte}>Le téléphone n&apos;a pas de réseau et votre journée n&apos;a pas encore été chargée.</Text>
          <Text style={styles.erreurTexte}>Rapprochez-vous d&apos;une zone couverte ou connectez-vous au Wi-Fi.</Text>
        </View>
        <BoutonSecondaire texte="Réessayer" icone="sync" onPress={onReessayer} />
      </View>
    </View>
  );
}

export default function Accueil() {
  // Vrai état du réseau (plus de valeur de test)
  const horsLigne = useEtatReseau() === 'HORS_LIGNE';
  // Le hook renvoie 4 choses ; on les récupère d'un coup entre accolades.
  const { interventions, clients, etat, recharger } = useInterventionsDuJour();
  const ouvrirFiche = useOuvrirFiche(); // appelée avant les "return" : un hook ne se place jamais après

  // Selon l'état du chargement, on affiche un écran différent.
  if (etat === 'chargement') return <Chargement />;
  if (etat === 'erreur') return <Erreur onReessayer={recharger} />;

  // ---------- ÉTAT 18 : AUCUNE INTERVENTION ----------
  if (interventions.length === 0) {
    return (
      <View style={styles.ecran}>
        <BandeauHaut />
        <View style={styles.vide}>
          <Ionicons name="calendar-outline" size={64} color={couleurs.encreSecondaire} />
          <Text style={styles.videTitre}>Aucune intervention aujourd&apos;hui</Text>
          <Text style={styles.videTexte}>Votre planificateur ne vous a rien attribué pour le moment.</Text>
          <BoutonSecondaire texte="Actualiser" icone="sync" onPress={recharger} />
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
  // On préfère une intervention "En route" ou "Sur place" ; à défaut, un chantier en cours.
  const interventionActive =
    interventions.find((i) => i.statut === 'EN_ROUTE' || i.statut === 'SUR_PLACE') ??
    interventions.find((i) => STATUTS_EN_COURS.includes(i.statut));

  // Fin prévue de la journée = la fin la plus tardive des interventions d'une journée.
  const fins = interventions.filter((i) => !estChantier(i)).map((i) => enMinutes(finDe(i)));
  const finPrevue = fins.length > 0 ? enHeure(Math.max(...fins)) : null; // "..." étale la liste en arguments

  // Date du jour en français, ex. "lundi 14 décembre", avec une majuscule au début.
  const dateBrute = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  const date = dateBrute.charAt(0).toUpperCase() + dateBrute.slice(1);

  // Nom du client d'une intervention ("?." et "??" : s'il est introuvable, on affiche un texte vide).
  const nomClient = (clientId: string) => clients[clientId]?.nom ?? '';

  return (
    <View style={styles.ecran}>
      <ScrollView contentContainerStyle={styles.defilement}>
        {/* ----- Bandeau bleu nuit : barre, mode hors ligne, avancement ----- */}
        <BandeauHaut grand>
          {horsLigne && (
            <Text style={styles.horsLigne}>
              <Text style={styles.horsLigneMot}>Hors ligne</Text>  vos données sont enregistrées
            </Text>
          )}

          <View style={styles.avancement}>
            <AnneauProgression traitees={traitees} total={interventions.length} />
            <View style={styles.resume}>
              <Text style={styles.date}>{date}</Text>
              <Text style={styles.resumeLigne}>
                <Text style={styles.resumeChiffre}>{enCours}</Text> intervention{enCours > 1 ? 's' : ''} en cours
              </Text>
              <Text style={styles.resumeLigne}>
                <Text style={styles.resumeChiffre}>{aVenir}</Text> à venir
              </Text>
              {finPrevue && <Text style={styles.resumeLigne}>Fin prévue vers {finPrevue}</Text>}
            </View>
          </View>
        </BandeauHaut>

        {/* ----- Carte de l'intervention en cours (seulement s'il y en a une) ----- */}
        {interventionActive && (
          <View style={styles.carte}>
            <View style={styles.carteHaut}>
              <Text style={styles.carteEtat}>
                {/* statuts[...].libelle donne "Sur place" ; .toLowerCase() le met en minuscules.
                    Pour un chantier, "En cours, chantier en cours" serait répétitif. */}
                {interventionActive.statut === 'CHANTIER_EN_COURS'
                  ? 'Chantier en cours'
                  : `En cours, ${statuts[interventionActive.statut].libelle.toLowerCase()}`}{' '}
                depuis {depuisDe(interventionActive)}
              </Text>
              {/* L'heure prévue n'a pas de sens pour un chantier commencé les jours d'avant : on la cache */}
              {!estChantier(interventionActive) && (
                <Text style={styles.carteHeure}>{debutDe(interventionActive)}</Text>
              )}
            </View>
            <Text style={styles.carteClient}>{nomClient(interventionActive.clientId)}</Text>
            <Text style={styles.carteTitre}>{interventionActive.motif}</Text>
            <BoutonPrincipal
              texte="Reprendre l'intervention"
              icone="play-outline"
              onPress={() => ouvrirFiche(interventionActive.id)}
            />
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
              heure={debutDe(i)}
              titre={i.motif}
              client={nomClient(i.clientId)}
              ville={i.adresse.ville}
              statut={i.statut}
              onPress={() => ouvrirFiche(i.id)}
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
  enteteGrand: { paddingBottom: 64 },

  horsLigne: { ...typo.corps, color: couleurs.texteSecondaireSurNuit, marginTop: espace.s, marginBottom: espace.s },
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

  // État 18 : aucune intervention
  vide: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: espace.m, paddingHorizontal: espace.xxl },
  videTitre: { ...typo.titreSection, color: couleurs.encre, textAlign: 'center' },
  videTexte: { ...typo.corps, color: couleurs.encreSecondaire, textAlign: 'center', marginBottom: espace.s },

  // État 19 : chargement (squelettes gris)
  squelettes: { padding: espace.l, gap: espace.l },
  squeletteTitre: { width: 180, height: 24, borderRadius: rayons.interne, backgroundColor: couleurs.separateur },
  squeletteLigne: {
    flexDirection: 'row', alignItems: 'center', gap: espace.m,
    minHeight: 72, paddingHorizontal: espace.l, backgroundColor: couleurs.surface,
  },
  bloc: { height: 16, borderRadius: 8, backgroundColor: couleurs.separateur },
  chargementTexte: { ...typo.corps, color: couleurs.encreSecondaire, textAlign: 'center' },

  // État 20 : erreur
  contenuErreur: { padding: espace.l, gap: espace.l },
  carteErreur: { padding: espace.l, gap: espace.s, backgroundColor: '#F8E4E2', borderRadius: rayons.panneau },
  erreurTitre: { ...typo.titreSection, color: couleurs.rouge },
  erreurTexte: { ...typo.corps, color: couleurs.encre },
});
