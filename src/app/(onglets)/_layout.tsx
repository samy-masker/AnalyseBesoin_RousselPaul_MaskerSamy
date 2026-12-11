// BARRE D'ONGLETS du bas : Accueil, Planning, Synchro, Profil.
// Le dossier "(onglets)" est un groupe : son nom n'apparaît pas dans l'adresse
// de l'écran ("/accueil" et non "/onglets/accueil").
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { couleurs, typo } from '../../theme';

type NomIcone = keyof typeof Ionicons.glyphMap;

// Petite fonction qui fabrique l'icône d'un onglet : pleine si actif, contour sinon.
function icone(plein: NomIcone, contour: NomIcone) {
  return ({ color, focused }: { color: string; focused: boolean }) => (
    <Ionicons name={focused ? plein : contour} size={24} color={color} />
  );
}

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
      <Tabs.Screen name="accueil" options={{ title: 'Accueil', tabBarIcon: icone('home', 'home-outline') }} />
      <Tabs.Screen name="planning" options={{ title: 'Planning', tabBarIcon: icone('calendar', 'calendar-outline') }} />
      <Tabs.Screen name="synchro" options={{ title: 'Synchro', tabBarIcon: icone('sync', 'sync-outline') }} />
      <Tabs.Screen name="profil" options={{ title: 'Profil', tabBarIcon: icone('person', 'person-outline') }} />
    </Tabs>
  );
}
