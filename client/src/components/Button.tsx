import React from 'react';
import { Text, View, TouchableOpacity } from 'react-native';
import tw from '../tw';

type Props = { label: string; onPress: () => void; disabled?: boolean };

export default function Button({ label, onPress, disabled }: Props) {
  return (
    <View style={tw`flex-1 justify-center items-center`}>
      <TouchableOpacity
        style={tw.style('w-[200px] h-[60px] bg-primary rounded-[55px] justify-center items-center', disabled && 'opacity-60')}
        onPress={onPress}
        disabled={disabled}
      >
        <Text style={tw`text-sm font-semibold text-white`}>{label}</Text>
      </TouchableOpacity>
    </View>
  );
}
