import React, { useEffect } from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { useFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold } from '@expo-google-fonts/inter';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { Provider as JotaiProvider } from 'jotai';
import OfflineBanner from '../components/OfflineBanner';
import Toast from '../components/Toast';
import { persister, queryClient } from '../lib/queryClient';
import { store, tokenAtom } from '../lib/atoms';
import { tokenStorage } from '../lib/tokenStorage';
import tw from '../lib/tw';

function Shell() {
  const insets = useSafeAreaInsets();
  return (
    <View style={tw`flex-1 bg-canvas`}>
      <Stack screenOptions={{ headerShown: false, contentStyle: tw`bg-canvas`, animation: 'slide_from_right' }}>
        {/* Data entry screens slide up as sheets. */}
        <Stack.Screen name="add-spend" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="add-money" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="should-buy" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="transaction/[id]" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="index" options={{ animation: 'fade' }} />
        <Stack.Screen name="login" options={{ animation: 'fade' }} />
        <Stack.Screen name="home" options={{ animation: 'fade' }} />
      </Stack>
      <Toast />
      <View style={{ paddingBottom: insets.bottom }}>
        <OfflineBanner />
      </View>
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold });

  useEffect(() => {
    tokenStorage.get().then((token) => store.set(tokenAtom, token ?? null));
  }, []);

  if (!fontsLoaded) return null;

  return (
    <GestureHandlerRootView style={tw`flex-1`}>
      <SafeAreaProvider>
        <PersistQueryClientProvider
          client={queryClient}
          persistOptions={{ persister }}
          // Replay changes that were made offline before the app was closed.
          onSuccess={() => queryClient.resumePausedMutations()}
        >
          <JotaiProvider store={store}>
            <Shell />
            <StatusBar style="dark" />
          </JotaiProvider>
        </PersistQueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
