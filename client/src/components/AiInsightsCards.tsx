import React, { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import PressableScale from './PressableScale';
import { GRADIENT } from './Button';
import { Icon } from './Icon';
import { api } from '../lib/api';
import { notify } from '../lib/confirm';
import { haptics } from '../lib/haptics';
import type { PersonaResponse, WrappedResponse } from '../lib/types';
import tw, { glow, shadow } from '../lib/tw';

export function PersonaCard() {
  const [data, setData] = useState<PersonaResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    try {
      const res = await api.aiPersona();
      setData(res);
      haptics.success();
    } catch {
      notify('Gemini is unavailable right now');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Animated.View entering={FadeInDown.delay(160).springify().damping(16)} style={tw`mx-5 mb-4`}>
      {data ? (
        <View style={[tw`rounded-2xl`, glow]}>
          <LinearGradient
            colors={GRADIENT}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[tw`rounded-2xl p-4 overflow-hidden`, { borderWidth: 1, borderColor: 'rgba(197, 164, 109, 0.30)' }]}
          >
            <View style={tw`flex-row items-center justify-between mb-2`}>
              <Text style={tw`text-[9px] font-semi text-accent-soft uppercase tracking-[1.4px]`}>Spending persona</Text>
              <View style={tw`px-2 py-0.5 rounded-full bg-white/10`}>
                <Text style={tw`text-[9.5px] font-semi text-accent-soft tracking-[1.2px]`}>{data.code}</Text>
              </View>
            </View>
            <Text style={tw`text-[18px] font-semi text-white`}>{data.title}</Text>
            <Text style={tw`text-[11px] font-medium text-white/75 mt-1 mb-3 leading-4`}>{data.tagline}</Text>
            <View style={[tw`pt-2.5 gap-1.5`, { borderTopWidth: 1, borderTopColor: 'rgba(197, 164, 109, 0.18)' }]}>
              {data.highlights.slice(0, 3).map((h, i) => (
                <Text key={i} style={tw`text-[10.5px] font-medium text-white/90`}>
                  {`·  ${h}`}
                </Text>
              ))}
            </View>
            <PressableScale onPress={generate} disabled={loading} style={tw`mt-3 self-end`}>
              <Text style={tw`text-[9.5px] font-semi text-accent-soft`}>{loading ? 'Refreshing…' : 'Regenerate'}</Text>
            </PressableScale>
          </LinearGradient>
        </View>
      ) : (
        <PressableScale
          onPress={generate}
          disabled={loading}
          style={[tw`bg-surface border border-line rounded-2xl p-4 flex-row items-center justify-between`, shadow]}
        >
          <View style={tw`flex-1 pr-3`}>
            <Text style={tw`text-[9.5px] font-semi text-accent uppercase tracking-[1.3px]`}>Spending persona</Text>
            <Text style={tw`text-[12px] font-semi text-ink mt-1`}>Reveal your monthly money MBTI</Text>
          </View>
          {loading ? (
            <ActivityIndicator size="small" color={tw.color('primary')} />
          ) : (
            <View style={tw`w-8 h-8 rounded-lg bg-primary justify-center items-center`}>
              <Icon name="star" size={13} color="#DFC9A1" />
            </View>
          )}
        </PressableScale>
      )}
    </Animated.View>
  );
}

export function WrappedCard() {
  const [data, setData] = useState<WrappedResponse | null>(null);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    try {
      const res = await api.aiWrapped();
      setData(res);
      setIndex(0);
      haptics.success();
    } catch {
      notify('Gemini is unavailable right now');
    } finally {
      setLoading(false);
    }
  };

  const slides = data?.slides ?? [];
  const slide = slides[index];

  return (
    <Animated.View entering={FadeInDown.delay(220).springify().damping(16)} style={tw`mx-5 mb-4`}>
      {slide ? (
        <View style={[tw`bg-surface border border-line rounded-2xl p-4`, shadow]}>
          <View style={tw`flex-row items-center justify-between mb-3`}>
            <Text style={tw`text-[9.5px] font-semi text-muted uppercase tracking-[1.3px]`}>Monthly wrapped</Text>
            <View style={tw`flex-row gap-1`}>
              {slides.map((_, i) => (
                <View
                  key={i}
                  style={[
                    tw`h-1 rounded-full`,
                    { width: i === index ? 16 : 6, backgroundColor: i === index ? tw.color('primary') : tw.color('line') },
                  ]}
                />
              ))}
            </View>
          </View>

          <Animated.View key={index} entering={FadeIn.duration(220)} style={tw`py-2`}>
            <Text style={tw`text-[9px] font-semi text-accent uppercase tracking-[1.3px]`}>{slide.label}</Text>
            <Text style={tw`text-[22px] font-semi text-ink mt-1`}>{slide.stat}</Text>
            <Text style={tw`text-[11px] font-medium text-body mt-1 leading-4`}>{slide.caption}</Text>
          </Animated.View>

          <View style={tw`flex-row items-center justify-between mt-3 pt-2.5 border-t border-line`}>
            <PressableScale
              onPress={() => setIndex((i) => Math.max(i - 1, 0))}
              disabled={index === 0}
              style={tw.style(index === 0 && 'opacity-30')}
            >
              <Text style={tw`text-[10.5px] font-semi text-body`}>Prev</Text>
            </PressableScale>
            <Text style={tw`text-[9.5px] font-medium text-muted`}>{`${index + 1} / ${slides.length}`}</Text>
            <PressableScale
              onPress={() => (index < slides.length - 1 ? setIndex((i) => i + 1) : generate())}
            >
              <Text style={tw`text-[10.5px] font-semi text-primary`}>
                {index < slides.length - 1 ? 'Next' : 'Refresh'}
              </Text>
            </PressableScale>
          </View>
        </View>
      ) : (
        <PressableScale
          onPress={generate}
          disabled={loading}
          style={[tw`bg-surface border border-line rounded-2xl p-4 flex-row items-center justify-between`, shadow]}
        >
          <View style={tw`flex-1 pr-3`}>
            <Text style={tw`text-[9.5px] font-semi text-accent uppercase tracking-[1.3px]`}>Monthly wrapped</Text>
            <Text style={tw`text-[12px] font-semi text-ink mt-1`}>Generate your 3-slide recap</Text>
          </View>
          {loading ? (
            <ActivityIndicator size="small" color={tw.color('primary')} />
          ) : (
            <View style={tw`w-8 h-8 rounded-lg bg-chip justify-center items-center`}>
              <Icon name="play-circle" size={14} color={tw.color('primary')} />
            </View>
          )}
        </PressableScale>
      )}
    </Animated.View>
  );
}
