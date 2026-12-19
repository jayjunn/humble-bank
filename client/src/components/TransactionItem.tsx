import React, { useRef } from 'react';
import { Pressable, Text, View } from 'react-native';
import Swipeable, { SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';
import { router } from 'expo-router';
import { Icon } from './Icon';
import { useDeleteTransaction } from '../hooks/queries';
import { getCategory } from '../lib/categories';
import { confirm } from '../lib/confirm';
import { formatDate, formatMoney } from '../lib/summary';
import type { Transaction } from '../lib/types';
import tw from '../lib/tw';

export default function TransactionItem({ item }: { item: Transaction }) {
  const swipeable = useRef<SwipeableMethods>(null);
  const { mutate: remove } = useDeleteTransaction();
  const category = getCategory(item.category);
  const pending = item._id.startsWith('temp-'); // optimistic row, not on the server yet

  const askDelete = () =>
    confirm('Delete transaction', `Remove "${item.description}"?`, () => remove(item._id));

  const DeleteAction = () => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Delete ${item.description}`}
      onPress={() => {
        swipeable.current?.close();
        askDelete();
      }}
      style={tw`bg-red-500 justify-center items-center w-20`}
    >
      <Icon name="delete" color="white" />
      <Text style={tw`text-xs font-bold text-white mt-1`}>Delete</Text>
    </Pressable>
  );

  return (
    <Swipeable ref={swipeable} renderRightActions={DeleteAction} enabled={!pending} overshootRight={false}>
      <Pressable
        disabled={pending}
        onPress={() => router.push(`/transaction/${item._id}`)}
        onLongPress={askDelete}
        accessibilityHint="Tap to edit, swipe left to delete"
        style={tw.style('flex-row items-center bg-white px-10 py-2.5', pending && 'opacity-50')}
      >
        <View style={tw`p-[14px] rounded-[14px] bg-chip`}>
          <Icon name={category.icon} color={category.color} />
        </View>

        <View style={tw`flex-1 pl-5`}>
          <Text style={tw`text-xs font-bold text-ink mb-[3px]`}>{item.description}</Text>
          <Text style={tw`text-xs font-bold text-faint`}>
            {pending ? 'Syncing…' : `${category.label} · ${formatDate(item.created)}`}
          </Text>
        </View>

        <Text style={tw.style('text-xs font-bold', item.amount < 0 ? 'text-ink' : 'text-primary')}>
          {formatMoney(item.amount)}
        </Text>
      </Pressable>
    </Swipeable>
  );
}
