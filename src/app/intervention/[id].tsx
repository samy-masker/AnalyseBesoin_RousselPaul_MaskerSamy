// ============================================================
// ÉCRANS 04, 05 et 03 : FICHE D'UNE INTERVENTION
// Une seule page qui s'adapte au statut de l'intervention :
//   Planifiée -> bouton "Je pars" ; En route -> bouton "Je suis arrivé" ;
//   Sur place / Chantier en cours -> la liste du compte rendu et le bouton pour le remplir.
// Le nom du fichier "[id].tsx" (entre crochets) veut dire : l'adresse est /intervention/<un identifiant>.
// ============================================================
import { useCallback, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import type { Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BadgeStatut, BoutonPrincipal, BoutonSecondaire, FriseStatut } from '../../components';
import { ModaleInterruption } from '../../features/interventions/ModaleInterruption';
import { CHAMPS, estRempli, lireChamps, nbRemplis } from '../../features/interventions/compteRendu';
import {
  adresseComplete, DUREE_PAR_DEFAUT_MIN, debutDe, estChantier, finDe, formaterDuree, heureDe, PHOTOS_MIN,
} from '../../features/interventions/outils';
import { getNomComplet } from '../../features/session/session';
import { changerStatut, getClient, getIntervention } from '../../services/intervention';
import { couleurs, espace, rayons, statuts, tailles, typo } from '../../theme';
import { LABELS_SOUS_STATUT } from '../../types';
import type { Client, Intervention, SousStatut, Statut } from '../../types';

// Dans quelle étape de la frise (0 à 3) se trouve-t-on ?
function etapeDe(statut: Statut): number {
  switch (statut) {
    case 'PLANIFIEE': return 0;
    case 'EN_ROUTE': return 1;
    case 'TERMINEE': return 3;
    default: return 2; // Sur place, chantier en cours, client absent, interrompue
  }
}

// "2026-12-14T08:30:00" -> "14/12"
function jourDe(dateIso: string): string {
  return dateIso.slice(8, 10) + '/' + dateIso.slice(5, 7);
}

// Une ligne "libellé gris + valeur en gras" des cartes d'informations.
function LigneInfo({ libelle, valeur }: { libelle: string; valeur: string }) {
  return (
    <View style={styles.ligneInfo}>
      <Text style={styles.infoLibelle}>{libelle}</Text>
      <Text style={styles.infoValeur}>{valeur}</Text>
    </View>
  );
}

export default function Fiche() {
  // useLocalSearchParams lit l'identifiant dans l'adresse : /intervention/i-004 -> id = "i-004"
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // La mémoire de l'écran (useState) : l'intervention, son client, et l'état de l'écran.
  const [intervention, setIntervention] = useState<Intervention | null>(null);
  const [client, setClient] = useState<Client | null>(null);
  const [etat, setEtat] = useState<'chargement' | 'introuvable' | 'erreur' | 'pret'>('chargement');
  const [erreurChargement, setErreurChargement] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null); // message d'erreur affiché au-dessus du bouton
  const [enCours, setEnCours] = useState(false);               // vrai pendant qu'une action est envoyée
  const [modaleOuverte, setModaleOuverte] = useState(false);   // fenêtre "Pourquoi interrompre ?"
  const [messageModale, setMessageModale] = useState<string | null>(null); // erreur affichée dans cette fenêtre

  // useFocusEffect : comme useEffect, mais il se relance AUSSI à chaque fois qu'on revient sur cet écran
  // (par exemple depuis le compte rendu), pour afficher les données à jour.
  // useCallback : mémorise la fonction pour que React ne la recrée pas à chaque affichage.
  useFocusEffect(useCallback(() => {
    async function charger() {
      try {
        const trouvee = await getIntervention(id);
        if (!trouvee) {
          setEtat('introuvable');
          return;
        }
        setIntervention(trouvee);
        setClient(await getClient(trouvee.clientId));
        setEtat('pret');
      } catch (erreur) {
        setErreurChargement(
          erreur instanceof Error
            ? erreur.message
            : "Impossible de charger l'intervention."
        );
        setEtat('erreur');
      }
    }
    charger();
  }, [id]));

  // Change le statut en appelant le service de Paul, qui applique les règles de gestion.
  async function changer(nouveau: Statut) {
    if (!intervention) return;
    setEnCours(true);
    setMessage(null);
    const resultat = await changerStatut(intervention.id, nouveau);
    setEnCours(false);
    if (resultat.ok) {
      setIntervention(resultat.intervention); // l'écran se met à jour tout seul
    } else {
      setMessage(resultat.erreur); // message en français écrit par Paul, affiché tel quel
    }
  }

  // Interrompt l'intervention avec le motif choisi dans la fenêtre (règle RG32).
  // Le service de Paul vérifie la règle ; s'il refuse, son message s'affiche dans la fenêtre.
  async function interrompre(sousStatut: SousStatut) {
    if (!intervention) return;
    setEnCours(true);
    setMessageModale(null);
    const resultat = await changerStatut(intervention.id, 'INTERROMPUE', { sousStatut });
    setEnCours(false);
    if (resultat.ok) {
      setModaleOuverte(false);
      setIntervention(resultat.intervention); // la fiche passe en lecture seule "Interrompue"
    } else {
      setMessageModale(resultat.erreur);
    }
  }

  // Ouvre l'application Téléphone ("tel:") ou Plans (lien de recherche d'itinéraire).
  function ouvrir(lien: string) {
    Linking.openURL(lien).catch(() => setMessage("Impossible d'ouvrir l'application."));
  }

  // Ouvre l'écran de saisie du compte rendu : /intervention/<id>/compte-rendu
  function ouvrirCompteRendu() {
    router.push(`/intervention/${id}/compte-rendu` as Href);
  }

  // Ouvre l'écran des pièces utilisées : /intervention/<id>/pieces
  function ouvrirPieces() {
    router.push(`/intervention/${id}/pieces` as Href);
  }

  // Ouvre l'écran des photos : /intervention/<id>/photos
  function ouvrirPhotos() {
    router.push(`/intervention/${id}/photos` as Href);
  }

  // Ouvre le récapitulatif avant clôture : /intervention/<id>/recapitulatif
  function ouvrirRecapitulatif() {
    router.push(`/intervention/${id}/recapitulatif` as Href);
  }

  // Ouvre l'écran "Client absent" : /intervention/<id>/client-absent
  function ouvrirClientAbsent() {
    router.push(`/intervention/${id}/client-absent` as Href);
  }

  // ---------- ÉCRANS D'ATTENTE ET D'ERREUR ----------
  if (etat !== 'pret' || !intervention) {
    return (
      <View style={[styles.ecran, styles.centre, { paddingTop: insets.top }]}>
        <Text style={styles.infoLibelle}>
          {etat === 'chargement'
            ? 'Chargement...'
            : etat === 'erreur'
              ? erreurChargement
              : 'Intervention introuvable.'}
        </Text>
        <BoutonSecondaire texte="Retour" icone="chevron-back" onPress={() => router.back()} />
      </View>
    );
  }

  const adresse = adresseComplete(intervention.adresse);
  const chantier = estChantier(intervention);
  const statut = intervention.statut;

  // Le gros bouton du bas : texte, icône et statut visé selon où on en est.
  let actionPrincipale: { texte: string; icone: 'arrow-forward' | 'location-outline'; vers: Statut } | null = null;
  if (statut === 'PLANIFIEE') actionPrincipale = { texte: 'Je pars', icone: 'arrow-forward', vers: 'EN_ROUTE' };
  if (statut === 'EN_ROUTE') actionPrincipale = { texte: 'Je suis arrivé', icone: 'location-outline', vers: 'SUR_PLACE' };
  const surPlace = statut === 'SUR_PLACE' || statut === 'CHANTIER_EN_COURS';
  // Les champs du compte rendu, lus depuis le texte enregistré (voir features/interventions/compteRendu.ts)
  const champsCR = lireChamps(intervention.compteRendu?.contenu);
  const nbPieces = intervention.piecesUtilisees.length;
  const crComplet = nbRemplis(champsCR) === CHAMPS.length;
  const nbPhotos = intervention.photos.length;
  const photosOk = nbPhotos >= PHOTOS_MIN;
  // Éléments de la liste : 3 champs + pièces (faite dès qu'il y en a une) + photos (faite à partir de 2)
  const nbFaits = nbRemplis(champsCR) + (nbPieces > 0 ? 1 : 0) + (photosOk ? 1 : 0);
  const nbTotal = CHAMPS.length + 2;

  return (
    <View style={styles.ecran}>
      <ScrollView contentContainerStyle={styles.defilement}>
        {/* ----- Bandeau bleu nuit : retour, motif, client, adresse, frise ----- */}
        <View style={[styles.entete, { paddingTop: insets.top }]}>
          <View style={styles.enteteHaut}>
            <Pressable style={styles.retour} onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Retour">
              <Ionicons name="chevron-back" size={26} color={couleurs.surface} />
              <Text style={styles.retourTexte}>Planning</Text>
            </Pressable>
            {/* Le lien "Interrompre" n'existe que quand on est sur place ou sur un chantier en cours */}
            {surPlace && (
              <Pressable
                style={styles.retour}
                onPress={() => { setMessageModale(null); setModaleOuverte(true); }}
                accessibilityRole="button"
                accessibilityLabel="Interrompre l'intervention"
              >
                <Text style={styles.lienEntete}>Interrompre</Text>
              </Pressable>
            )}
          </View>
          <Text style={styles.enteteMotif}>
            {intervention.motif}{chantier ? '' : `, ${debutDe(intervention)} - ${finDe(intervention)}`}
          </Text>
          <Text style={styles.enteteClient}>{client?.nom ?? ''}</Text>
          <Text style={styles.enteteAdresse}>{adresse}</Text>
          <View style={styles.frise}>
            <FriseStatut etape={etapeDe(statut)} />
          </View>
        </View>

        {/* ----- Appeler / Itinéraire ----- */}
        <View style={styles.actions}>
          <View style={{ flex: 1 }}>
            <BoutonSecondaire
              texte="Appeler"
              icone="call-outline"
              desactive={!client}
              onPress={() => client && ouvrir(`tel:${client.telephone}`)}
            />
          </View>
          <View style={{ flex: 1 }}>
            <BoutonSecondaire
              texte="Itinéraire"
              icone="location-outline"
              onPress={() => ouvrir(`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(adresse)}`)}
            />
          </View>
        </View>

        {/* ----- Motif, équipement, consignes d'accès ----- */}
        <View style={styles.carte}>
          <Text style={styles.infoLibelle}>Motif</Text>
          <Text style={styles.motif}>{intervention.motif}</Text>
          {intervention.equipement && <Text style={styles.equipement}>{intervention.equipement}</Text>}
          {intervention.consignesAcces && (
            <Text style={styles.acces}>
              <Text style={styles.accesMot}>Accès : </Text>{intervention.consignesAcces}
            </Text>
          )}
        </View>

        {/* ----- Informations, selon le statut ----- */}
        {statut === 'PLANIFIEE' && (
          <>
            <Text style={styles.titreSection}>Informations</Text>
            <View style={styles.panneau}>
              {chantier && intervention.dateDebut && intervention.dateFin ? (
                <LigneInfo libelle="Chantier" valeur={`Du ${jourDe(intervention.dateDebut)} au ${jourDe(intervention.dateFin)}`} />
              ) : (
                <LigneInfo libelle="Durée prévue" valeur={formaterDuree(DUREE_PAR_DEFAUT_MIN)} />
              )}
              <LigneInfo libelle="Technicien responsable" valeur={`${getNomComplet()} (vous)`} />
            </View>
          </>
        )}

        {statut === 'EN_ROUTE' && (
          <>
            <Text style={styles.titreSection}>Trajet</Text>
            <View style={styles.panneau}>
              <LigneInfo libelle="Parti à" valeur={intervention.heureDepart ? heureDe(intervention.heureDepart) : '-'} />
              <LigneInfo libelle="Arrivée prévue" valeur={debutDe(intervention)} />
            </View>
          </>
        )}

        {surPlace && (
          <>
            <Text style={styles.titreSection}>Sur place</Text>
            <View style={styles.panneau}>
              <LigneInfo libelle="Arrivé à" valeur={intervention.heureArrivee ? heureDe(intervention.heureArrivee) : '-'} />
            </View>

            {/* ----- Compte rendu : une ligne par champ, coché quand il est rempli ----- */}
            <View style={styles.titreAvecInfo}>
              <Text style={styles.titreSectionSansMarge}>Compte rendu</Text>
              <Text style={styles.infoLibelle}>
                {nbFaits} sur {nbTotal}
                {intervention.compteRendu ? `, enregistré à ${heureDe(intervention.compteRendu.dateModification)}` : ''}
              </Text>
            </View>
            <View style={styles.panneau}>
              {/* .map : pour chaque champ de la liste, on dessine une ligne appuyable */}
              {CHAMPS.map((champ) => {
                const rempli = estRempli(champsCR, champ.cle);
                return (
                  <Pressable
                    key={champ.cle}
                    style={styles.ligneChecklist}
                    onPress={ouvrirCompteRendu}
                    accessibilityRole="button"
                    accessibilityLabel={`${champ.libelle}, ${rempli ? 'rempli' : 'à remplir'}`}
                  >
                    {/* Coche verte si rempli, rond orange sinon (symbole + couleur, jamais la couleur seule) */}
                    <Ionicons
                      name={rempli ? 'checkmark-circle' : 'radio-button-off'}
                      size={28}
                      color={rempli ? couleurs.vert : couleurs.flamme}
                    />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.checklistTitre}>{champ.libelle}</Text>
                      <Text style={rempli ? styles.checklistValeur : styles.checklistAFaire} numberOfLines={1}>
                        {rempli ? champsCR[champ.cle] : 'À remplir'}
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={22} color={couleurs.encreSecondaire} />
                  </Pressable>
                );
              })}

              {/* Ligne "Pièces utilisées" : cochée dès qu'il y a au moins une pièce */}
              <Pressable
                style={styles.ligneChecklist}
                onPress={ouvrirPieces}
                accessibilityRole="button"
                accessibilityLabel={`Pièces utilisées, ${nbPieces} pièce${nbPieces > 1 ? 's' : ''}`}
              >
                <Ionicons
                  name={nbPieces > 0 ? 'checkmark-circle' : 'radio-button-off'}
                  size={28}
                  color={nbPieces > 0 ? couleurs.vert : couleurs.flamme}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.checklistTitre}>Pièces utilisées</Text>
                  <Text style={nbPieces > 0 ? styles.checklistValeur : styles.checklistAFaire}>
                    {nbPieces > 0 ? `${nbPieces} pièce${nbPieces > 1 ? 's' : ''}` : 'Aucune pour le moment'}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={22} color={couleurs.encreSecondaire} />
              </Pressable>

              {/* Ligne "Photos" : cochée à partir de 2 photos (règle RG17) */}
              <Pressable
                style={styles.ligneChecklist}
                onPress={ouvrirPhotos}
                accessibilityRole="button"
                accessibilityLabel={`Photos, ${nbPhotos} sur ${PHOTOS_MIN} minimum`}
              >
                <Ionicons
                  name={photosOk ? 'checkmark-circle' : 'radio-button-off'}
                  size={28}
                  color={photosOk ? couleurs.vert : couleurs.flamme}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.checklistTitre}>Photos</Text>
                  <Text style={photosOk ? styles.checklistValeur : styles.checklistAFaire}>
                    {photosOk ? `${nbPhotos} photos` : `${nbPhotos} sur ${PHOTOS_MIN} minimum`}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={22} color={couleurs.encreSecondaire} />
              </Pressable>
            </View>
          </>
        )}

        {/* Intervention terminée, client absent ou interrompue : lecture seule */}
        {!actionPrincipale && !surPlace && (
          <>
            <Text style={styles.titreSection}>Résultat</Text>
            <View style={styles.panneau}>
              <View style={styles.ligneInfo}>
                <BadgeStatut statut={statut} />
              </View>
              {intervention.motifAbsence && <LigneInfo libelle="Motif d'absence" valeur={intervention.motifAbsence} />}
              {intervention.sousStatut && <LigneInfo libelle="Motif d'interruption" valeur={LABELS_SOUS_STATUT[intervention.sousStatut]} />}
              {intervention.heureCloture && <LigneInfo libelle="Clôturée à" valeur={heureDe(intervention.heureCloture)} />}
            </View>
          </>
        )}
      </ScrollView>

      {/* ----- Barre du bas : message d'erreur + bouton principal ----- */}
      {(actionPrincipale || surPlace || message) && (
        <View style={[styles.barreBas, { paddingBottom: insets.bottom + espace.l }]}>
          {message && <Text style={styles.message}>{message}</Text>}
          {actionPrincipale && (
            <BoutonPrincipal
              texte={actionPrincipale.texte}
              icone={actionPrincipale.icone}
              desactive={enCours}
              onPress={() => changer(actionPrincipale.vers)}
            />
          )}
          {/* Le bouton propose la prochaine étape : compte rendu, puis photos, puis récapitulatif.
              (Les pièces sont facultatives : on y accède par leur ligne.) */}
          {surPlace && (!crComplet ? (
            <BoutonPrincipal texte="Continuer : compte rendu" icone="document-text-outline" onPress={ouvrirCompteRendu} />
          ) : !photosOk ? (
            <BoutonPrincipal texte="Continuer : photos" icone="camera-outline" onPress={ouvrirPhotos} />
          ) : (
            <BoutonPrincipal texte="Continuer : récapitulatif" icone="list-outline" onPress={ouvrirRecapitulatif} />
          ))}
          {/* "Client absent" n'est possible que depuis "Sur place" (règle RG11), pas sur un chantier */}
          {statut === 'SUR_PLACE' && (
            <Pressable style={styles.lienAbsent} onPress={ouvrirClientAbsent} accessibilityRole="button">
              <Text style={styles.lienAbsentTexte}>Client absent ?</Text>
            </Pressable>
          )}
        </View>
      )}

      <ModaleInterruption
        visible={modaleOuverte}
        enCours={enCours}
        message={messageModale}
        onAnnuler={() => setModaleOuverte(false)}
        onConfirmer={interrompre}
      />
    </View>
  );
}

// STYLES (rappels : flexDirection 'row' = côte à côte, gap = espace entre éléments,
// padding = marge intérieure, margin = marge extérieure, flex: 1 = prend la place restante)
const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: couleurs.fond },
  centre: { alignItems: 'center', justifyContent: 'center', gap: espace.l },
  defilement: { paddingBottom: espace.xxl },

  // Bandeau bleu nuit
  entete: { backgroundColor: couleurs.bleuNuit, paddingHorizontal: espace.l, paddingBottom: 56 },
  enteteHaut: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  retour: { flexDirection: 'row', alignItems: 'center', minHeight: 48, alignSelf: 'flex-start' },
  lienEntete: { ...typo.titreBarre, color: couleurs.surface, textDecorationLine: 'underline' },
  lienAbsent: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  lienAbsentTexte: { ...typo.corpsFort, color: couleurs.information, textDecorationLine: 'underline' },
  retourTexte: { ...typo.titreBarre, color: couleurs.surface },
  enteteMotif: { ...typo.corps, color: couleurs.texteSecondaireSurNuit, marginTop: espace.s },
  enteteClient: { ...typo.nomClient, color: couleurs.surface },
  enteteAdresse: { ...typo.corps, color: couleurs.surface },
  frise: { marginTop: espace.l },

  // Boutons Appeler / Itinéraire : la carte chevauche le bandeau (marge négative)
  actions: {
    flexDirection: 'row', gap: espace.m, marginTop: -36, marginHorizontal: espace.l, padding: espace.m,
    backgroundColor: couleurs.surface, borderRadius: rayons.panneau,
  },

  // Carte du motif
  carte: { margin: espace.l, padding: espace.l, gap: espace.xs, backgroundColor: couleurs.surface, borderRadius: rayons.panneau },
  motif: { ...typo.titreSection, color: couleurs.encre },
  equipement: { ...typo.corps, color: couleurs.encreSecondaire },
  acces: { ...typo.corps, color: couleurs.encre, marginTop: espace.xs },
  accesMot: { ...typo.corpsFort },

  // Titre "Compte rendu" avec "2 sur 3" à droite
  titreAvecInfo: {
    flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: espace.s,
    marginHorizontal: espace.l, marginTop: espace.l, marginBottom: espace.s,
  },
  titreSectionSansMarge: { ...typo.titreSection, color: couleurs.encre },

  // Lignes de la liste du compte rendu
  ligneChecklist: {
    flexDirection: 'row', alignItems: 'center', gap: espace.m, minHeight: tailles.ligneMin,
    paddingHorizontal: espace.l, paddingVertical: espace.m,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: couleurs.separateur,
  },
  checklistTitre: { ...typo.titreSection, color: couleurs.encre },
  checklistValeur: { ...typo.corps, color: couleurs.encreSecondaire },
  checklistAFaire: { ...typo.corpsFort, color: statuts.CLIENT_ABSENT.couleur },

  // Sections d'informations
  titreSection: { ...typo.titreSection, color: couleurs.encre, marginHorizontal: espace.l, marginBottom: espace.s },
  panneau: { marginHorizontal: espace.l, backgroundColor: couleurs.surface, borderRadius: rayons.panneau, overflow: 'hidden' },
  ligneInfo: {
    paddingHorizontal: espace.l, paddingVertical: espace.m,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: couleurs.separateur,
  },
  infoLibelle: { ...typo.corps, color: couleurs.encreSecondaire },
  infoValeur: { ...typo.corpsFort, color: couleurs.encre, fontWeight: '700' },

  // Barre du bas
  barreBas: {
    gap: espace.m, paddingHorizontal: espace.l, paddingTop: espace.m,
    backgroundColor: couleurs.fond, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: couleurs.separateur,
  },
  message: {
    ...typo.corps, color: couleurs.rouge, padding: espace.m, backgroundColor: '#F8E4E2', borderRadius: rayons.interne,
  },
});
