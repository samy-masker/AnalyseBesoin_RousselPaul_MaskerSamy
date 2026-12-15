// ============================================================
// ÉCRAN 08 : PIÈCES UTILISÉES
// Adresse : /intervention/<identifiant>/pieces
// Le technicien cherche une pièce dans le catalogue (géré par les planificateurs),
// l'ajoute, change la quantité (- / +) ou la retire (règles RG15 et RG16).
// Chaque action est envoyée au service de Paul, qui vérifie les règles.
// ============================================================
import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BoutonPrincipal } from '../../../components';
import {
  ajouterPiece, getClient, getIntervention, getPieces, retirerPiece,
} from '../../../services/intervention';
import { messageErreur } from '../../../services/helperReseau';
import type { ResultatAction } from '../../../services/intervention';
import { couleurs, espace, rayons, tailles, typo } from '../../../theme';
import type { Piece, PieceUtilisee } from '../../../types';

// Met un texte en minuscules et enlève les accents, pour que "joint" trouve "Joint" et "Sonde" trouve "sonde".
// normalize('NFD') sépare chaque lettre de son accent ; le replace supprime ensuite les accents.
function simplifier(texte: string): string {
  return texte.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

// Une pièce correspond-elle à ce que le technicien a tapé ? (on cherche dans le nom et la référence)
function correspond(piece: Piece, recherche: string): boolean {
  const cherche = simplifier(recherche.trim());
  return simplifier(piece.libelle).includes(cherche) || simplifier(piece.reference).includes(cherche);
}

export default function PiecesUtilisees() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // MÉMOIRE DE L'ÉCRAN
  const [catalogue, setCatalogue] = useState<Piece[]>([]);          // toutes les pièces possibles
  const [utilisees, setUtilisees] = useState<PieceUtilisee[]>([]);  // celles de cette intervention
  const [titre, setTitre] = useState('');
  const [recherche, setRecherche] = useState('');
  const [message, setMessage] = useState<string | null>(null);      // erreur renvoyée par le service de Paul
  const [enCours, setEnCours] = useState(false);                    // vrai pendant qu'une action est envoyée

  // Au démarrage : on charge le catalogue, l'intervention et son client.
  useEffect(() => {
    async function charger() {
      const intervention = await getIntervention(id);
      if (!intervention) return;
      const client = await getClient(intervention.clientId);
      setCatalogue(await getPieces());
      setUtilisees([...intervention.piecesUtilisees]);
      setTitre(client ? `${client.nom}, ${intervention.motif.toLowerCase()}` : intervention.motif);
    }
    // .catch : si le serveur ne répond pas, on affiche l'erreur au lieu de rester bloqué.
    charger().catch((e) => setMessage(messageErreur(e, 'Chargement impossible.')));
  }, [id]);

  // Exécute une action du service de Paul, puis met l'écran à jour avec le résultat.
  // "action" est une fonction qui renvoie le résultat (ok ou erreur).
  async function appliquer(action: () => Promise<ResultatAction>) {
    setEnCours(true);
    setMessage(null);
    const resultat = await action();
    setEnCours(false);
    if (resultat.ok) {
      setUtilisees([...resultat.intervention.piecesUtilisees]); // [...] = copie : l'écran se redessine
    } else {
      setMessage(resultat.erreur); // message de Paul affiché tel quel
    }
  }

  function ajouter(pieceId: string) {
    appliquer(() => ajouterPiece(id, pieceId, 1));
  }

  function retirer(pieceId: string) {
    appliquer(() => retirerPiece(id, pieceId));
  }

  // Le service de Paul sait ajouter et retirer, mais pas "mettre la quantité à X".
  // Pour diminuer de 1 : on retire la pièce, puis on la rajoute avec une quantité de moins.
  function diminuer(pieceId: string, quantite: number) {
    if (quantite <= 1) {
      retirer(pieceId);
      return;
    }
    appliquer(async () => {
      const retrait = await retirerPiece(id, pieceId);
      if (!retrait.ok) return retrait;
      return ajouterPiece(id, pieceId, quantite - 1);
    });
  }

  // Les pièces déjà ajoutées, avec leur nom, dans l'ordre du catalogue (l'ordre ne bouge donc pas).
  const ajoutees: { piece: Piece; quantite: number }[] = [];
  for (const piece of catalogue) {
    const deja = utilisees.find((u) => u.pieceId === piece.id);
    if (deja) ajoutees.push({ piece, quantite: deja.quantite });
  }

  // Les pièces du catalogue pas encore ajoutées et qui correspondent à la recherche.
  const resultats = catalogue.filter(
    (piece) => !utilisees.some((u) => u.pieceId === piece.id) && correspond(piece, recherche)
  );

  return (
    <KeyboardAvoidingView style={styles.ecran} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {/* ----- Bandeau bleu nuit ----- */}
      <View style={[styles.entete, { paddingTop: insets.top }]}>
        <Pressable style={styles.retour} onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Retour">
          <Ionicons name="chevron-back" size={26} color={couleurs.surface} />
          <Text style={styles.retourTexte}>Intervention</Text>
        </Pressable>
        <Text style={styles.enteteSousTitre}>{titre}</Text>
        <Text style={styles.enteteTitre}>Pièces utilisées</Text>
      </View>

      <ScrollView contentContainerStyle={styles.defilement} keyboardShouldPersistTaps="handled">
        {message && <Text style={styles.erreur}>{message}</Text>}

        {/* ----- Recherche dans le catalogue ----- */}
        <Text style={styles.libelle}>Rechercher dans le catalogue</Text>
        <TextInput
          style={styles.recherche}
          value={recherche}
          onChangeText={setRecherche}
          placeholder="Nom ou référence"
          placeholderTextColor={couleurs.encreSecondaire}
          autoCorrect={false}
          accessibilityLabel="Rechercher dans le catalogue"
        />

        {/* ----- Pièces ajoutées ----- */}
        <View style={styles.titreAvecInfo}>
          <Text style={styles.titreSection}>Ajoutées</Text>
          <Text style={styles.info}>{ajoutees.length} pièce{ajoutees.length > 1 ? 's' : ''}</Text>
        </View>
        <View style={styles.panneau}>
          {ajoutees.length === 0 && <Text style={styles.vide}>Aucune pièce ajoutée. Les pièces sont facultatives.</Text>}
          {ajoutees.map(({ piece, quantite }) => (
            <View key={piece.id} style={styles.ligne}>
              <View style={{ flex: 1 }}>
                <Text style={styles.nom}>{piece.libelle}</Text>
                <Text style={styles.info}>Réf. {piece.reference}</Text>
                <Pressable
                  onPress={() => retirer(piece.id)}
                  disabled={enCours}
                  style={styles.zoneTactile}
                  accessibilityRole="button"
                  accessibilityLabel={`Retirer ${piece.libelle}`}
                >
                  <Text style={styles.lienRetirer}>Retirer</Text>
                </Pressable>
              </View>
              {/* Sélecteur de quantité : - 1 + */}
              <View style={styles.quantite}>
                <Pressable
                  onPress={() => diminuer(piece.id, quantite)}
                  disabled={enCours}
                  style={styles.boutonQuantite}
                  accessibilityRole="button"
                  accessibilityLabel={`Diminuer la quantité de ${piece.libelle}`}
                >
                  <Ionicons name="remove" size={26} color={couleurs.encre} />
                </Pressable>
                <Text style={styles.chiffre}>{quantite}</Text>
                <Pressable
                  onPress={() => ajouter(piece.id)}
                  disabled={enCours}
                  style={styles.boutonQuantite}
                  accessibilityRole="button"
                  accessibilityLabel={`Augmenter la quantité de ${piece.libelle}`}
                >
                  <Ionicons name="add" size={26} color={couleurs.encre} />
                </Pressable>
              </View>
            </View>
          ))}
        </View>

        {/* ----- Catalogue ----- */}
        <View style={styles.titreAvecInfo}>
          <Text style={styles.titreSection}>Catalogue</Text>
          <Text style={styles.info}>{recherche.trim() ? `résultats pour "${recherche.trim()}"` : 'toutes les pièces'}</Text>
        </View>
        <View style={styles.panneau}>
          {resultats.length === 0 && <Text style={styles.vide}>Aucune pièce trouvée.</Text>}
          {resultats.map((piece) => (
            <View key={piece.id} style={styles.ligne}>
              <View style={{ flex: 1 }}>
                <Text style={styles.nom}>{piece.libelle}</Text>
                <Text style={styles.info}>Réf. {piece.reference}</Text>
              </View>
              <Pressable
                onPress={() => ajouter(piece.id)}
                disabled={enCours}
                style={styles.zoneTactile}
                accessibilityRole="button"
                accessibilityLabel={`Ajouter ${piece.libelle}`}
              >
                <Text style={styles.lienAjouter}>Ajouter</Text>
              </Pressable>
            </View>
          ))}
        </View>
        <Text style={styles.info}>Pièce introuvable ? Seuls les planificateurs modifient le catalogue.</Text>
      </ScrollView>

      {/* ----- Barre du bas ----- */}
      <View style={[styles.barreBas, { paddingBottom: insets.bottom + espace.l }]}>
        <BoutonPrincipal texte="Valider les pièces" icone="checkmark" onPress={() => router.back()} />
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
  defilement: { padding: espace.l, gap: espace.s },
  erreur: { ...typo.corps, color: couleurs.rouge, padding: espace.m, backgroundColor: '#F8E4E2', borderRadius: rayons.interne },
  libelle: { ...typo.corpsFort, color: couleurs.encre },
  recherche: {
    ...typo.corps, color: couleurs.encre, minHeight: tailles.boutonPrincipal, paddingHorizontal: espace.m,
    backgroundColor: couleurs.surface, borderRadius: rayons.panneau, borderWidth: 1, borderColor: couleurs.contour,
  },
  titreAvecInfo: {
    flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: espace.s, marginTop: espace.l,
  },
  titreSection: { ...typo.titreSection, color: couleurs.encre },
  info: { ...typo.corps, color: couleurs.encreSecondaire },
  panneau: { backgroundColor: couleurs.surface, borderRadius: rayons.panneau, overflow: 'hidden' },
  vide: { ...typo.corps, color: couleurs.encreSecondaire, padding: espace.l },
  ligne: {
    flexDirection: 'row', alignItems: 'center', gap: espace.m, minHeight: tailles.ligneMin,
    paddingHorizontal: espace.l, paddingVertical: espace.m,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: couleurs.separateur,
  },
  nom: { ...typo.corpsFort, color: couleurs.encre },
  zoneTactile: { minHeight: tailles.cibleMin, justifyContent: 'center' },
  lienRetirer: { ...typo.corpsFort, color: couleurs.rouge, textDecorationLine: 'underline' },
  lienAjouter: { ...typo.corpsFort, color: couleurs.information, textDecorationLine: 'underline' },
  quantite: {
    flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: couleurs.contour, borderRadius: rayons.panneau,
  },
  boutonQuantite: { width: tailles.cibleMin, height: tailles.cibleMin, alignItems: 'center', justifyContent: 'center' },
  chiffre: { ...typo.titreSection, color: couleurs.encre, minWidth: 28, textAlign: 'center' },
  barreBas: {
    paddingHorizontal: espace.l, paddingTop: espace.m,
    backgroundColor: couleurs.fond, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: couleurs.separateur,
  },
});
