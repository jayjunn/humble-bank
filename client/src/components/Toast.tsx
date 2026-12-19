import React from 'react';
import { Text } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAtomValue } from 'jotai';
import { Icon } from './Icon';
import { toastAtom } from '../lib/atoms';
import tw, { shadow } from '../lib/tw';

const ICONS = { mail: 'mail', check: 'check-circle', warning: 'warning' } as const;

export default function Toast() {
  const toast = useAtomValue(toastAtom);
  const insets = useSafeAreaInsets();
  if (!toast) return null;
  return (
    <Animated.View
      key={toast.id}
      entering={FadeInUp.springify().damping(15)}
      exiting={FadeOutUp.duration(200)}
      pointerEvents="none"
      accessibilityLiveRegion="polite"
      style={[tw`absolute left-5 right-5 z-50 flex-row items-center bg-ink rounded-2xl px-4 py-3.5`, shadow, { top: insets.top + 8 }]}
    >
      <Icon name={ICONS[toast.icon ?? 'check']} color="white" size={18} />
      <Text style={tw`flex-1 ml-3 text-sm font-semi text-white`}>{toast.text}</Text>
    </Animated.View>
  );
}
