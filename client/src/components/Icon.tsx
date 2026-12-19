import React, { ComponentProps } from 'react';
import { View } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import tw, { shadow } from '../lib/tw';

export type IconName = ComponentProps<typeof AntDesign>['name'];

export const Icon = ({ name, color = tw.color('ink'), size = 20 }: { name: IconName; color?: string; size?: number }) => (
  <AntDesign name={name} size={size} color={color} />
);

export const IconButton = ({ name }: { name: IconName }) => (
  <View style={[tw`w-11 h-11 rounded-full bg-surface justify-center items-center`, shadow]}>
    <Icon name={name} size={18} />
  </View>
);

// Category-style badge: icon on a soft tint of its own colour.
export const IconBadge = ({ name, color, size = 44 }: { name: IconName; color: string; size?: number }) => (
  <View style={[tw`rounded-2xl justify-center items-center`, { width: size, height: size, backgroundColor: `${color}1A` }]}>
    <Icon name={name} color={color} size={size * 0.42} />
  </View>
);
