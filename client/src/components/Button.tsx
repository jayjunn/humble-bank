import React from 'react';
import { Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import PressableScale from './PressableScale';
import tw, { glow } from '../lib/tw';

type Props = { label: string; onPress: () => void; disabled?: boolean; variant?: 'primary' | 'ghost' };

export const GRADIENT = ['#2B1945', '#3E255D'] as const;

export default function Button({ label, onPress, disabled, variant = 'primary' }: Props) {
  const box = tw`h-11 rounded-xl justify-center items-center`;
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      style={[
        tw.style('w-full max-w-[320px] self-center', disabled && 'opacity-50'),
        variant === 'primary' && [glow, tw`rounded-xl`],
      ]}
    >
      {variant === 'primary' ? (
        <LinearGradient
          colors={GRADIENT}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[box, { borderWidth: 1, borderColor: 'rgba(197, 164, 109, 0.32)' }]}
        >
          <Text style={tw`text-[12px] font-semi text-[#FAF9F7] tracking-wide`}>{label}</Text>
        </LinearGradient>
      ) : (
        <View style={[box, tw`bg-surface border border-line`]}>
          <Text style={tw`text-[12px] font-semi text-body`}>{label}</Text>
        </View>
      )}
    </PressableScale>
  );
}
