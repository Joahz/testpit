import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DialogProvider } from '../components/Dialogs';
import { StoreProvider, useStore } from '../lib/store';
import { T } from '../ui';

function Gate() {
  const { state } = useStore();
  if (!state) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: T.bg }}><ActivityIndicator color={T.pine} /></View>;
  return (
    <DialogProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerStyle: { backgroundColor: T.pine }, headerTintColor: T.pineInk, headerTitleStyle: { fontFamily: T.serif, fontWeight: '700' }, contentStyle: { backgroundColor: T.bg } }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="person/[id]" options={{ title: '' }} />
        <Stack.Screen name="data" options={{ title: 'Your data' }} />
      </Stack>
    </DialogProvider>
  );
}

export default function RootLayout() {
  return <SafeAreaProvider><StoreProvider><Gate /></StoreProvider></SafeAreaProvider>;
}
