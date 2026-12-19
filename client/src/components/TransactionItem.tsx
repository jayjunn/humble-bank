import React from 'react';
import { Text, View, TouchableOpacity, Alert } from 'react-native';
import { PlainIcon } from './Icon';
import { useDeleteTransaction } from '../hooks/useTransactions';
import { formatDate } from '../utils';
import { Transaction } from '../types';
import tw from '../tw';

export default function TransactionItem({ item }: { item: Transaction }) {
  const { mutate: remove } = useDeleteTransaction();

  const confirmDelete = () =>
    Alert.alert('Confirmation', 'Do you want to remove this transaction?', [
      { text: 'Yes', onPress: () => remove(item._id) },
      { text: 'No' },
    ]);

  return (
    <View style={tw`flex-row justify-around items-center p-2.5 px-[50px] w-[400px] mb-px`}>
      <TouchableOpacity onPress={confirmDelete}>
        <View style={tw`p-[18px] rounded-[14px] justify-center bg-chip -ml-2.5`}>
          <PlainIcon name="isv" />
        </View>
      </TouchableOpacity>

      <View style={tw`flex-4 justify-center w-[200px] pl-5`}>
        <Text style={tw`text-xs font-bold text-ink mb-[3px]`}>{item.description}</Text>
        <Text style={tw`text-xs font-bold text-faint`}>{formatDate(item.created)}</Text>
      </View>

      <View style={tw`items-end justify-center mr-2.5`}>
        <Text style={tw`text-xs font-bold text-ink text-center`}>£ {item.amount}</Text>
      </View>
    </View>
  );
}
