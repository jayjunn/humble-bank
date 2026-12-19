import React, { useSyncExternalStore } from 'react';
import { Text, View } from 'react-native';
import { onlineManager, useMutationState } from '@tanstack/react-query';
import tw from '../lib/tw';

const useOnline = () =>
  useSyncExternalStore(onlineManager.subscribe.bind(onlineManager), () => onlineManager.isOnline());

export default function OfflineBanner() {
  const online = useOnline();
  const queued = useMutationState({ filters: { status: 'pending' } }).length;
  if (online) return null;
  return (
    <View style={tw`bg-ink py-2 px-5`} accessibilityLiveRegion="polite">
      <Text style={tw`text-xs font-bold text-white text-center`}>
        {`You're offline${queued ? ` · ${queued} change${queued > 1 ? 's' : ''} will sync when you're back` : ''}`}
      </Text>
    </View>
  );
}
