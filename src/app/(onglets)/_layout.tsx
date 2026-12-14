// ============================================================
// BARRE D'ONGLETS du bas : Accueil, Planning, Synchro, Profil.
// ============================================================
//
// Le dossier "(onglets)" est un "groupe" : son nom, entre parenthèses, n'apparaît pas dans
// l'adresse de l'écran ("/accueil" et non "/onglets/accueil"). Il sert à ranger les fichiers.
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router'; // "Tabs" = barre d'onglets
import { couleurs, typo } from '../../theme'; // "../.." = on remonte de deux dossiers

// La liste des onglets. "nom" correspond au nom du fichier de l'écran (accueil.tsx...).
// "plein" = icône de l'onglet actif, "contour" = icône des autres onglets.
// "as const" : TypeScript retient les noms d'icônes exacts (il les vérifie).
const onglets = [
  { nom: 'accueil', titre: 'Accueil', plein: 'home', contour: 'home-outline' },
  { nom: 'planning', titre: 'Planning', plein: 'calendar', contour: 'calendar-outline' },
  { nom: 'synchro', titre: 'Synchro', plein: 'sync', contour: 'sync-outline' },
  { nom: 'profil', titre: 'Profil', plein: 'person', contour: 'person-outline' },
] as const;

export default function OngletsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,                              // pas d'en-tête automatique
        tabBarActiveTintColor: couleurs.bleuNuit,        // texte de l'onglet actif
        tabBarInactiveTintColor: couleurs.encreSecondaire,
        tabBarLabelStyle: { ...typo.petiteLegende },
        tabBarStyle: { backgroundColor: couleurs.surface },
      }}
    >
      {/* .map() parcourt la liste ci-dessus et crée un onglet pour chaque élément.
          "key" aide React à reconnaître chaque élément d'une liste. */}
      {onglets.map((onglet) => (
        <Tabs.Screen
          key={onglet.nom}
          name={onglet.nom}
          options={{
            title: onglet.titre,
            tabBarIcon: ({ focused }) => (
              // Icône pleine si l'onglet est actif ("focused"), contour sinon.
              // Couleur : bleu nuit si actif, gris sinon.
              <Ionicons
                name={focused ? onglet.plein : onglet.contour}
                size={24}
                color={focused ? couleurs.bleuNuit : couleurs.encreSecondaire}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
