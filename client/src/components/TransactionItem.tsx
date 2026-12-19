import React, { useRef } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeOutLeft, LinearTransition, SharedValue, useAnimatedStyle } from 'react-native-reanimated';
import Swipeable, { SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';
import { router } from 'expo-router';
import { Icon, IconBadge } from './Icon';
import { useDeleteTransaction, useMoney } from '../hooks/queries';
import { getCategory } from '../lib/categories';
import { confirm } from '../lib/confirm';
import { haptics } from '../lib/haptics';
import { formatDate } from '../lib/summary';
import type { Transaction } from '../lib/types';
import tw from '../lib/tw';

// Hidden until the row is swiped, so it never peeks out behind the rounded corners.
function DeleteAction({ progress, label, onPress }: { progress: SharedValue<number>; label: string; onPress: () => void }) {
  const style = useAnimatedStyle(() => ({ opacity: Math.min(progress.value * 2, 1) }));
  return (
    <Animated.View style={[tw`ml-2`, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Delete ${label}`}
        onPress={onPress}
        style={tw`flex-1 bg-danger justify-center items-center w-20 rounded-2xl`}
      >
        <Icon name="delete" color="white" />
        <Text style={tw`text-[11px] font-semi text-white mt-1`}>Delete</Text>
      </Pressable>
    </Animated.View>
  );
}

export default function TransactionItem({ item, index = 0 }: { item: Transaction; index?: number }) {
  const money = useMoney();
  const swipeable = useRef<SwipeableMethods>(null);
  const { mutate: remove } = useDeleteTransaction();
  const category = getCategory(item.category);
  const pending = item._id.startsWith('temp-'); // optimistic row, not on the server yet
  const income = item.amount > 0;

  const askDelete = () => {
    haptics.warn();
    confirm('Delete transaction', `Remove "${item.description}"?`, () => remove(item._id));
  };

  const row = (
    <Pressable
      disabled={pending}
      onPress={() => router.push(`/transaction/${item._id}`)}
      onLongPress={askDelete}
      accessibilityHint={Platform.OS === 'web' ? 'Tap to edit, long-press to delete' : 'Tap to edit, swipe left to delete'}
      style={({ pressed }) =>
        tw.style(
          'flex-row items-center bg-surface border border-line rounded-xl px-3 py-2.5',
          pressed && 'bg-chip',
          pending && 'opacity-50'
        )
      }
    >
      <IconBadge name={category.icon} color={category.color} size={30} />
      <View style={tw`flex-1 px-2.5`}>
        <Text style={tw`text-[11.5px] font-semi text-ink`} numberOfLines={1}>
          {item.description}
        </Text>
        <Text style={tw`text-[9.5px] font-medium text-muted mt-0.5`}>
          {pending ? 'Syncing…' : `${category.label} · ${formatDate(item.created)}`}
          {item.source === 'gmail' ? '  ·  ✉︎ Gmail' : item.source === 'capture' ? '  ·  ⚡ Auto' : ''}
        </Text>
      </View>
      <Text style={tw.style('text-[11.5px] font-semi', income ? 'text-positive' : 'text-ink')}>
        {`${income ? '+' : ''}${money(item.amount)}`}
      </Text>
    </Pressable>
  );

  return (
    <Animated.View
      entering={FadeInDown.delay(Math.min(index, 12) * 40).springify().damping(16)}
      exiting={FadeOutLeft.duration(200)}
      layout={LinearTransition.springify().damping(18)}
      style={tw`px-5 mb-1.5`}
    >
      {/* Swipe to delete on devices. On web the swipe handler blocks touch scrolling,
          so there delete is a long-press or the edit screen. */}
      {Platform.OS === 'web' ? (
        row
      ) : (
        <Swipeable
          ref={swipeable}
          enabled={!pending}
          overshootRight={false}
          renderRightActions={(progress) => (
            <DeleteAction
              progress={progress}
              label={item.description}
              onPress={() => {
                swipeable.current?.close();
                askDelete();
              }}
            />
          )}
        >
          {row}
        </Swipeable>
      )}
    </Animated.View>
  );
}
