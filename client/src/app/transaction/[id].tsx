import React from 'react';
import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import TransactionForm from '../../components/TransactionForm';
import { useDeleteTransaction, useTransactions, useUpdateTransaction } from '../../hooks/queries';
import { confirm } from '../../lib/confirm';
import tw from '../../lib/tw';

export default function EditTransaction() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: transactions } = useTransactions();
  const { mutate: update } = useUpdateTransaction();
  const { mutate: remove } = useDeleteTransaction();
  const item = transactions?.find((t) => t._id === id);

  if (!item) {
    return (
      <SafeAreaView style={tw`flex-1 items-center justify-center`}>
        <Text style={tw`text-xs font-bold text-faint`}>Transaction not found</Text>
      </SafeAreaView>
    );
  }

  return (
    <TransactionForm
      title="Edit"
      isSpending={item.amount < 0}
      initial={item}
      onSubmit={(input) => update({ id: item._id, ...input })}
      onDelete={() =>
        confirm('Delete transaction', `Remove "${item.description}"?`, () => {
          remove(item._id);
          router.back();
        })
      }
    />
  );
}
