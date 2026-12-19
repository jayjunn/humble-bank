import React, { useState } from 'react';
import { Text, TextInput, TextInputProps, View } from 'react-native';
import tw from '../lib/tw';

// The focus state is drawn by the border, so drop the browser's default outline on web.
const noOutline = { outlineStyle: 'none' } as object;

export const Label = ({ children }: { children: string }) => (
  <Text style={tw`text-[9px] font-semi text-muted uppercase tracking-[1.3px] mb-1.5`}>{children}</Text>
);

export default function Field({ label, ...inputProps }: TextInputProps & { label: string }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={tw`w-full max-w-[320px] self-center mb-4`}>
      <Label>{label}</Label>
      <TextInput
        style={[
          tw.style('h-11 px-3.5 rounded-xl bg-surface border text-[12px] font-medium text-ink', focused ? 'border-primary' : 'border-line'),
          noOutline,
        ]}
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

// Centred amount entry used on the add / edit screens.
export function AmountInput({ label, value, onChangeText, symbol = '£' }: { label: string; value: string; onChangeText: (v: string) => void; symbol?: string }) {
  return (
    <View style={tw`items-center mb-6`}>
      <Label>{label}</Label>
      <View style={tw`flex-row items-center`}>
        <Text style={tw`text-[20px] font-medium text-accent mr-1`}>{symbol}</Text>
        <TextInput
          style={[tw`text-[30px] font-semi text-ink min-w-[70px] text-center tracking-tight`, noOutline]}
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
