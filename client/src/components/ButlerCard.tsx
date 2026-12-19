import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import PressableScale from './PressableScale';
import { Icon } from './Icon';
import { api } from '../lib/api';
import type { ButlerResponse } from '../lib/types';
import tw, { shadow } from '../lib/tw';

const MOOD_DOT: Record<ButlerResponse['mood'], string> = {
  approve: '#3D6355',
  tease: '#C5A46D',
  warn: '#8C5258',
};

export default function ButlerCard() {
  const [data, setData] = useState<ButlerResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.aiButler();
      setData(res);
      setUnavailable(false);
    } catch {
      setUnavailable(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    api
      .aiButler()
      .then((res) => {
        if (cancelled) return;
        setData(res);
        setUnavailable(false);
      })
      .catch(() => {
        if (cancelled) return;
        setUnavailable(true);
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (unavailable && !data) return null;

  return (
    <Animated.View
      entering={FadeIn.duration(300)}
      style={[tw`mx-5 mt-3 bg-surface border border-line rounded-xl px-3.5 py-2.5 flex-row items-center`, shadow]}
    >
      <View
        style={[
          tw`w-1.5 h-1.5 rounded-full mr-2.5`,
          { backgroundColor: data ? MOOD_DOT[data.mood] : tw.color('accent') },
        ]}
      />
      <View style={tw`flex-1 pr-2`}>
        <Text style={tw`text-[8px] font-semi text-accent uppercase tracking-[1.2px]`}>Butler note</Text>
        {loading && !data ? (
          <Text style={tw`text-[10.5px] font-medium text-muted mt-0.5`}>Reading your week…</Text>
        ) : (
          <Text style={tw`text-[11px] font-medium text-ink mt-0.5 leading-4`} numberOfLines={2}>
            {data?.message}
          </Text>
        )}
      </View>
      <PressableScale
        onPress={load}
        disabled={loading}
        accessibilityRole="button"
        accessibilityLabel="Refresh butler note"
        hitSlop={10}
      >
        {loading ? (
          <ActivityIndicator size="small" color={tw.color('accent')} />
        ) : (
          <Icon name="reload" size={12} color={tw.color('muted')} />
        )}
      </PressableScale>
    </Animated.View>
  );
}
