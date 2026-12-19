import React, { ComponentProps } from 'react';
import { View } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import tw from '../lib/tw';

export type IconName = ComponentProps<typeof AntDesign>['name'];

export const Icon = ({ name, color = tw.color('ink'), size = 16 }: { name: IconName; color?: string; size?: number }) => (
  <AntDesign name={name} size={size} color={color} />
);

export const IconButton = ({ name }: { name: IconName }) => (
  <View style={tw`w-8 h-8 rounded-[10px] bg-surface border border-line justify-center items-center`}>
    <Icon name={name} size={14} color={tw.color('primary')} />
  </View>
);

// Category-style badge: icon on a soft tint of its own colour.
export const IconBadge = ({ name, color, size = 32 }: { name: IconName; color: string; size?: number }) => (
  <View style={[tw`rounded-lg justify-center items-center`, { width: size, height: size, backgroundColor: `${color}18` }]}>
    <Icon name={name} color={color} size={Math.round(size * 0.44)} />
  </View>
);
