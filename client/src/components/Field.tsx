import React from 'react';
import { Text, TextInput, TextInputProps, View } from 'react-native';
import tw from '../lib/tw';

export const Underline = ({ width = 'w-60' }: { width?: string }) => (
  <View style={tw.style('border-b border-black/50 m-2.5 -mt-0.5', width)} />
);

export default function Field({ label, ...inputProps }: TextInputProps & { label: string }) {
  return (
    <View style={tw`items-center mb-5`}>
      <Text style={tw`text-xs font-bold text-ink`}>{label}</Text>
      <TextInput
        style={tw`mt-2.5 h-10 w-[280px] p-2.5 text-center text-base text-ink`}
        placeholderTextColor={tw.color('muted')}
        returnKeyType="done"
        accessibilityLabel={label}
        {...inputProps}
      />
      <Underline />
    </View>
  );
}
