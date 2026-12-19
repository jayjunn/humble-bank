import React from 'react';
import { Text } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Icon } from './Icon';
import { GRADIENT } from './Button';
import tw, { glow } from '../lib/tw';

export default function SuccessOverlay({ visible, label = 'Saved' }: { visible: boolean; label?: string }) {
  if (!visible) return null;
  return (
    <Animated.View entering={FadeIn.duration(150)} style={tw`absolute inset-0 z-10 bg-canvas/95 justify-center items-center`}>
      <Animated.View entering={ZoomIn.springify().damping(12)} style={[glow, tw`rounded-full`]}>
        <LinearGradient colors={GRADIENT} style={tw`w-24 h-24 rounded-full justify-center items-center`}>
          <Icon name="check" color="white" size={44} />
        </LinearGradient>
      </Animated.View>
      <Animated.View entering={FadeIn.delay(150)}>
        <Text style={tw`mt-5 text-base font-heavy text-ink`}>{label}</Text>
      </Animated.View>
    </Animated.View>
  );
}
