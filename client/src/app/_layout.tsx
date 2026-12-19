import React, { useEffect } from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { Provider as JotaiProvider } from 'jotai';
import OfflineBanner from '../components/OfflineBanner';
import { persister, queryClient } from '../lib/queryClient';
import { store, tokenAtom } from '../lib/atoms';
import { tokenStorage } from '../lib/tokenStorage';
import tw from '../lib/tw';

function Shell() {
  const insets = useSafeAreaInsets();
  return (
    <View style={tw`flex-1 bg-white`}>
      <Stack screenOptions={{ headerShown: false, contentStyle: tw`bg-white` }} />
      <View style={{ paddingBottom: insets.bottom }}>
        <OfflineBanner />
      </View>
    </View>
  );
}

export default function RootLayout() {
  useEffect(() => {
    tokenStorage.get().then((token) => store.set(tokenAtom, token ?? null));
  }, []);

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
