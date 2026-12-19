import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Redirect } from 'expo-router';
import { useAtomValue } from 'jotai';
import Button from '../components/Button';
import { useMe } from '../hooks/queries';
import { tokenAtom } from '../lib/atoms';
import tw from '../lib/tw';

// Entry gate: signed out → login, no budget yet → setup, otherwise home.
export default function Index() {
  const token = useAtomValue(tokenAtom);
  const me = useMe();
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  if (token === null) return <Redirect href="/login" />;
  if (me.data) return <Redirect href={me.data.budget == null ? '/setup' : '/home'} />;

  return (
    <View style={tw`flex-1 items-center justify-center gap-5 px-10`}>
      {me.isError ? (
        <>
          <Text style={tw`text-sm font-semi text-body`}>{"Can't reach the server"}</Text>
          <Button label="Try again" onPress={() => me.refetch()} />
        </>
      ) : (
        <>
          <ActivityIndicator color={tw.color('primary')} />
          {/* The free Render instance sleeps when idle and takes a while to wake up. */}
          {slow && (
            <Animated.Text entering={FadeIn} style={tw`text-xs font-medium text-muted text-center`}>
              Waking up the server, this can take up to a minute…
            </Animated.Text>
          )}
        </>
      )}
    </View>
  );
}
