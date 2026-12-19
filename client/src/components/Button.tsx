import React from 'react';
import { Pressable, Text } from 'react-native';
import tw from '../lib/tw';

type Props = { label: string; onPress: () => void; disabled?: boolean; variant?: 'primary' | 'ghost' };

export default function Button({ label, onPress, disabled, variant = 'primary' }: Props) {
  const primary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) =>
        tw.style(
          'w-[200px] h-[56px] rounded-full justify-center items-center self-center',
          primary ? 'bg-primary' : 'border border-primary',
          (pressed || disabled) && 'opacity-60'
        )
      }
    >
      <Text style={tw.style('text-sm font-semibold', primary ? 'text-white' : 'text-primary')}>{label}</Text>
    </Pressable>
  );
}
