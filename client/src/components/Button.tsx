import React from 'react';
import { Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import PressableScale from './PressableScale';
import tw, { glow } from '../lib/tw';

type Props = { label: string; onPress: () => void; disabled?: boolean; variant?: 'primary' | 'ghost' };

export const GRADIENT = ['#9D5CFF', '#7B2FF7', '#5A1BD6'] as const;

export default function Button({ label, onPress, disabled, variant = 'primary' }: Props) {
  const box = tw`h-14 rounded-2xl justify-center items-center`;
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      style={[tw.style('w-full max-w-[320px] self-center', disabled && 'opacity-50'), variant === 'primary' && [glow, tw`rounded-2xl`]]}
    >
      {variant === 'primary' ? (
        <LinearGradient colors={GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={box}>
          <Text style={tw`text-[15px] font-heavy text-white`}>{label}</Text>
        </LinearGradient>
      ) : (
        <View style={[box, tw`bg-surface border border-line`]}>
          <Text style={tw`text-[15px] font-semi text-body`}>{label}</Text>
        </View>
      )}
    </PressableScale>
  );
}
