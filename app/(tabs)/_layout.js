import { Tabs } from 'expo-router';
import { useContext } from 'react';
import { useColorScheme } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { AppContext } from '../../src/context/AppContext';

export default function TabsLayout() {
  const app = useContext(AppContext);
  const colorScheme = useColorScheme();
  const isDarkMode = app.themePreference === 'system' 
    ? colorScheme === 'dark' 
    : app.themePreference === 'dark';

  const tabBarActiveTintColor = '#007AFF';
  const tabBarInactiveTintColor = isDarkMode ? '#888' : '#ccc';
  const tabBarBackgroundColor = isDarkMode ? '#1a1a1a' : '#fff';

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor,
        tabBarInactiveTintColor,
        tabBarStyle: {
          backgroundColor: tabBarBackgroundColor,
          borderTopColor: isDarkMode ? '#333' : '#eee',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="home" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="expenses"
        options={{
          title: 'Expenses',
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="receipt" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="balances"
        options={{
          title: 'Balances',
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="account-balance-wallet" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="settings" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
