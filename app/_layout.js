import { Stack } from 'expo-router';
import { useContext, useEffect } from 'react';
import { ActivityIndicator, Text, useColorScheme, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { AppContextProvider, AppContext } from '../src/context/AppContext';
import {
  loadInitialGroupSnapshot,
  loadGroupWorkspace,
  loadAppSettings,
  loadGuideVisibilityPreference,
  loadBackupActivity,
} from '../src/data/localSnapshotStore';
import { recomputeLedger } from '../src/domain/services/balanceEngine';

function LayoutContent() {
  const colorScheme = useColorScheme();
  const app = useContext(AppContext);
  const isDarkMode = app.themePreference === 'system' 
    ? colorScheme === 'dark' 
    : app.themePreference === 'dark';

  useEffect(() => {
    let isMounted = true;

    async function bootstrap() {
      try {
        const [initialSnapshot, initialGuideVisibility, workspace, settings, backupActivity] =
          await Promise.all([
            loadInitialGroupSnapshot(),
            loadGuideVisibilityPreference(),
            loadGroupWorkspace(),
            loadAppSettings(),
            loadBackupActivity(),
          ]);

        if (!isMounted) return;

        app.setInitialState({
          groupSnapshot: initialSnapshot,
          ledger: recomputeLedger(initialSnapshot),
          showGuide: initialGuideVisibility,
          groups: workspace.groups,
          activeGroupId: workspace.activeGroupId,
          profileNameInput: settings.profileName,
          currencyInput: settings.currency,
          themePreference: settings.themePreference,
          lastBackupExportedAt: backupActivity.lastExportedAt,
          lastBackupRestoredAt: backupActivity.lastRestoredAt,
        });
      } catch (error) {
        if (!isMounted) return;
        app.setLoadError(error instanceof Error ? error.message : 'Unknown initialization error');
      }
    }

    bootstrap();
    return () => {
      isMounted = false;
    };
  }, []);

  const backgroundColor = isDarkMode ? '#1a1a1a' : '#fff';
  const foregroundColor = isDarkMode ? '#fff' : '#111';

  // Always show *something* while bootstrapping or on failure
  if (app.loadError) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor }}>
        <Text style={{ color: foregroundColor, fontSize: 18, fontWeight: '600', marginBottom: 8 }}>
          Failed to load app
        </Text>
        <Text style={{ color: foregroundColor, opacity: 0.85, textAlign: 'center' }}>{app.loadError}</Text>
      </View>
    );
  }

  if (!app.groupSnapshot) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor }}>
        <ActivityIndicator />
        <Text style={{ color: foregroundColor, opacity: 0.85 }}>Loading…</Text>
      </View>
    );
  }

  return (
    <>
      <Stack
        screenOptions={{
          headerShown: false,
          animationEnabled: true,
          cardStyle: {
            backgroundColor,
          },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
    </>
  );
}

export default function Layout() {
  return (
    <AppContextProvider>
      <LayoutContent />
    </AppContextProvider>
  );
}
