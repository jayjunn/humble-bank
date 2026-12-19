import React from 'react';
import { Text, View, TouchableOpacity } from 'react-native';
import { IconButton } from './Icon';
import tw from '../tw';

type Props = { title?: string; icon?: string; onIconPress?: () => void };

export default function Header({ title, icon, onIconPress }: Props) {
  return (
    <View style={tw`w-full flex-row items-center justify-center`}>
      {icon && (
        <TouchableOpacity style={tw`absolute left-5 bottom-5 p-3.5 z-10`} onPress={onIconPress}>
          <IconButton name={icon} />
        </TouchableOpacity>
      )}
      <Text style={tw`text-xs font-bold text-ink p-[30px] mb-6`}>{title}</Text>
    </View>
  );
}
