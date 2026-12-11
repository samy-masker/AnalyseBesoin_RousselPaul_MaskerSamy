// BARRE D'ONGLETS du bas : Accueil, Planning, Synchro, Profil.
// Le dossier "(onglets)" est un groupe : son nom n'apparaît pas dans l'adresse
// de l'écran ("/accueil" et non "/onglets/accueil").
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { couleurs, typo } from '../../theme';

// La liste des onglets. "plein" = icône de l'onglet actif, "contour" = icône des autres.
// "nom" correspond au nom du fichier de l'écran (accueil.tsx, planning.tsx...).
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
        headerShown: false,
        tabBarActiveTintColor: couleurs.bleuNuit,
        tabBarInactiveTintColor: couleurs.encreSecondaire,
        tabBarLabelStyle: { ...typo.petiteLegende },
        tabBarStyle: { backgroundColor: couleurs.surface },
      }}
    >
      {/* On crée un onglet pour chaque élément de la liste ci-dessus */}
      {onglets.map((onglet) => (
        <Tabs.Screen
          key={onglet.nom}
          name={onglet.nom}
          options={{
            title: onglet.titre,
            // Couleur de l'icône : bleu nuit si l'onglet est actif ("focused"), gris sinon.
            tabBarIcon: ({ focused }) => (
              <Ionicons name={focused ? onglet.plein : onglet.contour} size={24} color={focused ? couleurs.bleuNuit : couleurs.encreSecondaire} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
