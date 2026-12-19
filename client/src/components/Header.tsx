import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { IconButton, IconName } from './Icon';
import tw from '../lib/tw';

type Action = { icon: IconName; onPress: () => void; label: string };
type Props = { title?: string; left?: Action; right?: Action };

const ActionButton = ({ icon, onPress, label }: Action) => (
  <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={8}>
    <IconButton name={icon} />
  </Pressable>
);

export default function Header({ title, left, right }: Props) {
  return (
    <View style={tw`w-full flex-row items-center justify-between px-5 pt-2 pb-6`}>
      <View style={tw`w-[50px]`}>{left && <ActionButton {...left} />}</View>
      <Text style={tw`text-xs font-bold text-ink`}>{title}</Text>
      <View style={tw`w-[50px]`}>{right && <ActionButton {...right} />}</View>
    </View>
  );
}
