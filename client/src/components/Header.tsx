import React from 'react';
import { Text, View } from 'react-native';
import PressableScale from './PressableScale';
import { IconButton, IconName } from './Icon';
import tw from '../lib/tw';

type Action = { icon: IconName; onPress: () => void; label: string };
type Props = { title?: string; left?: Action; right?: Action };

const ActionButton = ({ icon, onPress, label }: Action) => (
  <PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={8} scaleTo={0.9}>
    <IconButton name={icon} />
  </PressableScale>
);

export default function Header({ title, left, right }: Props) {
  return (
    <View style={tw`w-full flex-row items-center justify-between px-5 pt-2 pb-4`}>
      <View style={tw`w-9`}>{left && <ActionButton {...left} />}</View>
      <Text style={tw`text-[12px] font-semi text-ink tracking-wide`}>{title}</Text>
      <View style={tw`w-9`}>{right && <ActionButton {...right} />}</View>
    </View>
  );
}
