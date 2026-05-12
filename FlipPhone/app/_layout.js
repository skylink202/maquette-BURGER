import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Platform, View } from 'react-native';
import { colors } from '../src/theme/colors';

export default function RootLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 82 : 62,
          paddingBottom: Platform.OS === 'ios' ? 24 : 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: colors.tabActive,
        tabBarInactiveTintColor: colors.tabInactive,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Recherche',
          tabBarIcon: ({ color, size, focused }) => (
            <View style={focused ? { backgroundColor: colors.accentDim, borderRadius: 10, padding: 4 } : {}}>
              <Ionicons name={focused ? 'search' : 'search-outline'} size={22} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="calculator"
        options={{
          title: 'Calculateur',
          tabBarIcon: ({ color, size, focused }) => (
            <View style={focused ? { backgroundColor: colors.accentDim, borderRadius: 10, padding: 4 } : {}}>
              <Ionicons name={focused ? 'calculator' : 'calculator-outline'} size={22} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: 'Expert IA',
          tabBarIcon: ({ color, size, focused }) => (
            <View style={focused ? { backgroundColor: colors.accentDim, borderRadius: 10, padding: 4 } : {}}>
              <Ionicons name={focused ? 'chatbubble-ellipses' : 'chatbubble-ellipses-outline'} size={22} color={color} />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}
