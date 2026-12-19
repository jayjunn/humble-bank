import React, { ComponentProps } from 'react';
import { View } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import tw from '../lib/tw';

export type IconName = ComponentProps<typeof AntDesign>['name'];

export const Icon = ({ name, color = tw.color('ink'), size = 20 }: { name: IconName; color?: string; size?: number }) => (
  <AntDesign name={name} size={size} color={color} />
);

export const IconButton = ({ name }: { name: IconName }) => (
  <View style={tw`w-[50px] h-[50px] rounded-2xl border-[1.2px] border-edge justify-center items-center`}>
    <Icon name={name} />
  </View>
);
