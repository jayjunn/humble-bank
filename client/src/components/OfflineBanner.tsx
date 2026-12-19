import React, { useSyncExternalStore } from 'react';
import { Text } from 'react-native';
import Animated, { SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { onlineManager, useMutationState } from '@tanstack/react-query';
import { Icon } from './Icon';
import tw from '../lib/tw';

const useOnline = () =>
  useSyncExternalStore(onlineManager.subscribe.bind(onlineManager), () => onlineManager.isOnline());

export default function OfflineBanner() {
  const online = useOnline();
  const queued = useMutationState({ filters: { status: 'pending' } }).length;
  if (online) return null;
  return (
    <Animated.View
      entering={SlideInDown}
      exiting={SlideOutDown}
      style={tw`flex-row items-center justify-center gap-2 bg-ink py-2.5 px-5`}
      accessibilityLiveRegion="polite"
    >
      <Icon name="disconnect" color="white" size={14} />
      <Text style={tw`text-xs font-semi text-white`}>
        {`Offline${queued ? ` · ${queued} change${queued > 1 ? 's' : ''} will sync when you're back` : ''}`}
      </Text>
    </Animated.View>
  );
}
