import React from 'react';
import { Text, View, TextInput, TextInputProps } from 'react-native';
import DivideLine from './DivideLine';
import tw from '../tw';

type Props = TextInputProps & { label: string };

export default function MoneyInput({ label, ...inputProps }: Props) {
  return (
    <View style={tw`items-center mb-5`}>
      <Text style={tw`text-xs font-bold text-ink`}>{label}</Text>
      <TextInput
        style={tw`mt-2.5 h-10 w-[280px] p-2.5 text-center text-base text-muted`}
        returnKeyType="done"
        placeholderTextColor={tw.color('muted')}
        {...inputProps}
      />
      <DivideLine width="w-60" />
    </View>
  );
}
