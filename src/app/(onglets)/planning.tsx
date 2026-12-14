// ============================================================
// ÉCRAN 02 : PLANNING (vues Jour et Liste)
// Vue Jour : une grille d'heures avec les interventions placées à leur horaire.
// Vue Liste : les mêmes interventions, en liste simple.
// Choix du projet : pas de vue Semaine (voir README, "Écarts avec la conception").
// Les interventions viennent du service de Paul, via le hook useInterventionsDuJour.
// ============================================================
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BadgeStatut, BoutonSecondaire, EnteteAppli, LigneIntervention } from '../../components';
import { debutDe, enHeure, enMinutes, estChantier, finDe } from '../../features/interventions/outils';
import { useInterventionsDuJour } from '../../features/interventions/useInterventionsDuJour';
import { useOuvrirFiche } from '../../features/interventions/navigation';
import { couleurs, espace, rayons, statuts, typo } from '../../theme';
import type { Intervention } from '../../types';

// ---------- RÉGLAGES DE LA GRILLE ----------
const HEURE_DEBUT = 8;        // la grille commence à 08:00
const HEURE_FIN = 18;         // et finit à 18:00
const HAUTEUR_HEURE = 78;     // 1 heure = 78 px de haut (donc 1 minute = 78 / 60 px)
const DECALAGE_HAUT = 12;     // petit espace au-dessus de la 1re heure
const LARGEUR_LIBELLES = 56;  // colonne des "08:00", "09:00"...

// Les 7 jours de la semaine, dans l'ordre (lundi en premier).
const NOMS_JOURS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

// Position verticale (en px) d'une heure (exprimée en minutes) dans la grille.
function positionDe(minutes: number): number {
  return DECALAGE_HAUT + ((minutes - HEURE_DEBUT * 60) / 60) * HAUTEUR_HEURE;
}

// ---------- SÉLECTEUR JOUR / LISTE ----------
type Vue = 'jour' | 'liste'; // les deux valeurs possibles

function SelecteurVue({ vue, onChange }: { vue: Vue; onChange: (v: Vue) => void }) {
  // Une liste de boutons décrits par un objet : on évite de recopier deux fois le même code.
  const choix: { cle: Vue; texte: string }[] = [
    { cle: 'jour', texte: 'Jour' },
    { cle: 'liste', texte: 'Liste' },
  ];
  return (
    <View style={styles.selecteur}>
      {choix.map((c) => (
        <Pressable
          key={c.cle}
          style={[styles.choix, vue === c.cle && styles.choixActif]}
          onPress={() => onChange(c.cle)}
          accessibilityRole="button"
          accessibilityState={{ selected: vue === c.cle }} // lu par les lecteurs d'écran
        >
          <Text style={[styles.choixTexte, vue === c.cle && styles.choixTexteActif]}>{c.texte}</Text>
        </Pressable>
      ))}
    </View>
  );
}

// ---------- UN CRÉNEAU DANS LA GRILLE ----------
// Un créneau = une intervention + l'endroit où la dessiner (début et fin en minutes).
type CreneauData = { intervention: Intervention; client: string; debut: number; fin: number };

function Creneau({ creneau, onPress }: { creneau: CreneauData; onPress: () => void }) {
  const { intervention, client, debut, fin } = creneau;
  const hauteur = ((fin - debut) / 60) * HAUTEUR_HEURE; // la durée donne la hauteur

  // Statuts "actifs" : fond orange, donc texte blanc.
  const actif = intervention.statut === 'EN_ROUTE' || intervention.statut === 'SUR_PLACE';
  const couleurTexte = actif ? couleurs.surface : couleurs.encre;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={[
        styles.creneau,
        { top: positionDe(debut), height: hauteur, backgroundColor: statuts[intervention.statut].fond },
      ]}
    >
      <View style={styles.creneauHaut}>
        <Text style={[styles.creneauHeure, { color: couleurTexte }]}>
          {enHeure(debut)} - {enHeure(fin)}
        </Text>
        <BadgeStatut statut={intervention.statut} surFonce={actif} />
      </View>
      <Text style={[styles.creneauTitre, { color: couleurTexte }]} numberOfLines={1}>
        {intervention.motif}
      </Text>
      {/* Le détail n'apparaît que si le créneau est assez haut (sinon il serait coupé) */}
      {hauteur >= 80 && (
        <Text style={[styles.creneauDetail, { color: actif ? couleurs.surface : couleurs.encreSecondaire }]} numberOfLines={1}>
          {client}, {intervention.adresse.rue}
        </Text>
      )}
    </Pressable>
  );
}

export default function Planning() {
  const insets = useSafeAreaInsets();
  const { interventions, clients, etat, recharger } = useInterventionsDuJour();
  const ouvrirFiche = useOuvrirFiche();
  const [vue, setVue] = useState<Vue>('jour'); // vue affichée

  // ---------- CALCUL DE LA SEMAINE EN COURS ----------
  const aujourdhui = new Date();
  // getDay() : dimanche = 0, lundi = 1... On le décale pour que lundi = 0.
  const indexAujourdhui = (aujourdhui.getDay() + 6) % 7;
  const [jourChoisi, setJourChoisi] = useState(indexAujourdhui); // 0 = lundi ... 6 = dimanche

  // Date de chaque jour de la semaine : on part d'aujourd'hui et on ajoute/retire des jours.
  const jours = NOMS_JOURS.map((nom, index) => {
    const date = new Date(aujourdhui);
    date.setDate(aujourdhui.getDate() + (index - indexAujourdhui));
    return { nom, numero: date.getDate(), index };
  });

  // Le service de Paul ne renvoie que les interventions d'AUJOURD'HUI : pour un autre jour, rien à montrer.
  const duJour = jourChoisi === indexAujourdhui ? interventions : [];
  const nomClient = (clientId: string) => clients[clientId]?.nom ?? '';

  // Les chantiers de plusieurs jours vont dans un bandeau "Journée" ; les autres dans la grille.
  const chantiers = duJour.filter((i) => estChantier(i));
  const enGrille = duJour
    .filter((i) => !estChantier(i))
    .sort((a, b) => a.dateHeurePrevue.localeCompare(b.dateHeurePrevue)); // du plus tôt au plus tard

  // On fabrique les créneaux. La durée est la même pour tous (1 h 30), donc deux interventions
  // proches se chevauchent : on arrête chaque créneau quand le suivant commence.
  const creneaux: CreneauData[] = enGrille.map((intervention, index) => {
    const suivante = enGrille[index + 1]; // l'intervention d'après (undefined pour la dernière)
    const debut = enMinutes(debutDe(intervention));
    const finTheorique = enMinutes(finDe(intervention));
    const fin = suivante ? Math.min(finTheorique, enMinutes(debutDe(suivante))) : finTheorique;
    return { intervention, client: nomClient(intervention.clientId), debut, fin };
  });

  // Ligne rouge de l'heure actuelle (seulement si on regarde aujourd'hui et si l'heure est dans la grille).
  const minutesActuelles = aujourdhui.getHours() * 60 + aujourdhui.getMinutes();
  const afficherHeureActuelle =
    jourChoisi === indexAujourdhui && minutesActuelles >= HEURE_DEBUT * 60 && minutesActuelles <= HEURE_FIN * 60;

  // Array.from({ length: 11 }, ...) fabrique la liste [8, 9, 10, ... 18].
  const heures = Array.from({ length: HEURE_FIN - HEURE_DEBUT + 1 }, (_, i) => HEURE_DEBUT + i);

  // Ce qu'on affiche sous le bandeau, selon l'état du chargement.
  let contenu;
  if (etat === 'chargement') {
    contenu = (
      <View style={styles.vide}>
        <Text style={styles.videTexte}>Chargement de votre journée...</Text>
      </View>
    );
  } else if (etat === 'erreur') {
    contenu = (
      <View style={styles.vide}>
        <Text style={styles.videTexte}>Impossible de charger votre journée.</Text>
        <BoutonSecondaire texte="Réessayer" icone="sync" onPress={recharger} />
      </View>
    );
  } else if (duJour.length === 0) {
    contenu = (
      <View style={styles.vide}>
        <Text style={styles.videTexte}>Aucune intervention ce jour.</Text>
      </View>
    );
  } else if (vue === 'jour') {
    contenu = (
      <ScrollView>
        {/* Chantiers de plusieurs jours : un bandeau "Journée" en haut */}
        {chantiers.map((c) => (
          <View key={c.id} style={styles.chantier}>
            <BadgeStatut statut={c.statut} />
            <Text style={styles.chantierTitre} numberOfLines={1}>{c.motif}</Text>
          </View>
        ))}
        <View style={{ height: DECALAGE_HAUT + (HEURE_FIN - HEURE_DEBUT) * HAUTEUR_HEURE + 40 }}>
          {/* Une ligne et un libellé par heure */}
          {heures.map((h) => (
            <View key={h} style={[styles.ligneHeure, { top: positionDe(h * 60) }]}>
              <Text style={styles.libelleHeure}>{String(h).padStart(2, '0')}:00</Text>
              <View style={styles.traitHeure} />
            </View>
          ))}

          {/* Les interventions, placées chacune à leur horaire */}
          {creneaux.map((c) => (
            <Creneau key={c.intervention.id} creneau={c} onPress={() => ouvrirFiche(c.intervention.id)} />
          ))}

          {/* Ligne rouge : l'heure qu'il est maintenant */}
          {afficherHeureActuelle && (
            <View style={[styles.maintenant, { top: positionDe(minutesActuelles) }]}>
              <View style={styles.maintenantPoint} />
              <View style={styles.maintenantTrait} />
            </View>
          )}
        </View>
      </ScrollView>
    );
  } else {
    contenu = (
      <ScrollView contentContainerStyle={styles.liste}>
        {duJour.map((i) => (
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
      </ScrollView>
    );
  }

  return (
    <View style={styles.ecran}>
      {/* ----- Bandeau bleu nuit : titre, sélecteur de vue, jours de la semaine ----- */}
      <View style={[styles.entete, { paddingTop: insets.top }]}>
        <EnteteAppli titre="Mon planning" />
        <SelecteurVue vue={vue} onChange={setVue} />

        <View style={styles.semaine}>
          {jours.map((j) => {
            const choisi = j.index === jourChoisi;
            return (
              <Pressable
                key={j.nom}
                style={styles.jour}
                onPress={() => setJourChoisi(j.index)}
                accessibilityRole="button"
                accessibilityLabel={`${j.nom} ${j.numero}`}
              >
                <Text style={[styles.jourNom, choisi && styles.jourNomChoisi]}>{j.nom}</Text>
                {/* Pastille orange derrière le jour choisi */}
                <View style={[styles.jourCercle, choisi && styles.jourCercleChoisi]}>
                  <Text style={styles.jourNumero}>{j.numero}</Text>
                </View>
                {/* Petit point sous le jour d'aujourd'hui : c'est le seul jour dont on connaît les interventions */}
                <View style={[styles.point, j.index === indexAujourdhui ? styles.pointVisible : null]} />
              </Pressable>
            );
          })}
        </View>
      </View>

      {contenu}
    </View>
  );
}

// STYLES (rappels : "position: 'absolute'" = placé avec top/left/right par rapport au parent,
// sans tenir compte des autres éléments)
const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: couleurs.surface },
  entete: { backgroundColor: couleurs.bleuNuit, paddingHorizontal: espace.l, paddingBottom: espace.m },

  // Sélecteur Jour / Liste
  selecteur: {
    flexDirection: 'row', marginTop: espace.s, padding: 4,
    backgroundColor: couleurs.bleuNuitClair, borderRadius: rayons.panneau,
  },
  choix: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: rayons.interne },
  choixActif: { backgroundColor: couleurs.surface },
  choixTexte: { ...typo.corpsFort, color: couleurs.texteSecondaireSurNuit },
  choixTexteActif: { color: couleurs.bleuNuit },

  // Jours de la semaine
  semaine: { flexDirection: 'row', marginTop: espace.m },
  jour: { flex: 1, alignItems: 'center', minHeight: 48 },
  jourNom: { ...typo.legende, color: couleurs.texteSecondaireSurNuit },
  jourNomChoisi: { color: couleurs.surface, fontWeight: '700' },
  jourCercle: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  jourCercleChoisi: { backgroundColor: couleurs.flamme },
  jourNumero: { ...typo.titreSection, color: couleurs.surface },
  point: { width: 6, height: 6, borderRadius: 3, marginTop: 4 },
  pointVisible: { backgroundColor: couleurs.flammeClair },

  // Bandeau "Journée" des chantiers de plusieurs jours
  chantier: {
    flexDirection: 'row', alignItems: 'center', gap: espace.m,
    marginHorizontal: espace.l, marginTop: espace.m, padding: espace.m,
    backgroundColor: statuts.CHANTIER_EN_COURS.fond, borderRadius: rayons.interne,
  },
  chantierTitre: { ...typo.corpsFort, flex: 1, color: couleurs.encre },

  // Grille horaire
  ligneHeure: { position: 'absolute', left: 0, right: 0, flexDirection: 'row', alignItems: 'center' },
  libelleHeure: { ...typo.legende, width: LARGEUR_LIBELLES, paddingLeft: espace.s, color: couleurs.encreSecondaire },
  traitHeure: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: couleurs.separateur },

  // Créneau d'intervention
  creneau: {
    position: 'absolute', left: LARGEUR_LIBELLES + espace.s, right: espace.s,
    paddingHorizontal: espace.m, paddingVertical: espace.s,
    borderRadius: rayons.interne, overflow: 'hidden',
  },
  creneauHaut: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  creneauHeure: { ...typo.corpsFort, fontVariant: ['tabular-nums'] },
  creneauTitre: { ...typo.corpsFort, fontWeight: '700' },
  creneauDetail: { ...typo.legende },

  // Ligne rouge "maintenant"
  maintenant: { position: 'absolute', left: LARGEUR_LIBELLES - 8, right: 0, flexDirection: 'row', alignItems: 'center' },
  maintenantPoint: { width: 10, height: 10, borderRadius: 5, backgroundColor: couleurs.rouge },
  maintenantTrait: { flex: 1, height: 2, backgroundColor: couleurs.rouge },

  // Vue Liste et messages (chargement, erreur, aucune intervention)
  liste: { paddingTop: espace.s },
  vide: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: espace.m, backgroundColor: couleurs.fond, padding: espace.l },
  videTexte: { ...typo.corps, color: couleurs.encreSecondaire, textAlign: 'center' },
});
