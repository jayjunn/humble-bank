import React, { useState } from 'react';
import { Text, TextInput, TextInputProps, View } from 'react-native';
import tw from '../lib/tw';

export const Label = ({ children }: { children: string }) => (
  <Text style={tw`text-[11px] font-semi text-muted uppercase tracking-wider mb-2`}>{children}</Text>
);

export default function Field({ label, ...inputProps }: TextInputProps & { label: string }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={tw`w-full max-w-[320px] self-center mb-5`}>
      <Label>{label}</Label>
      <TextInput
        style={tw.style(
          'h-14 px-4 rounded-2xl bg-surface border text-base font-medium text-ink',
          focused ? 'border-primary' : 'border-line'
        )}
        placeholderTextColor={tw.color('muted')}
        returnKeyType="done"
        accessibilityLabel={label}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        {...inputProps}
      />
    </View>
  );
}

// Big centred amount entry used on the add / edit screens.
export function AmountInput({ label, value, onChangeText }: { label: string; value: string; onChangeText: (v: string) => void }) {
  return (
    <View style={tw`items-center mb-8`}>
      <Label>{label}</Label>
      <View style={tw`flex-row items-center`}>
        <Text style={tw`text-4xl font-heavy text-muted mr-1`}>£</Text>
        <TextInput
          style={tw`text-5xl font-black text-ink min-w-[80px] text-center`}
          value={value}
          onChangeText={onChangeText}
          keyboardType="decimal-pad"
          placeholder="0"
          placeholderTextColor={tw.color('faint')}
          accessibilityLabel={label}
          autoFocus
        />
      </View>
    </View>
  );
}
