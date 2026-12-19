import React from 'react';
import { FlatList, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useAtomValue } from 'jotai';
import Header from '../components/Header';
import SearchBar from '../components/SearchBar';
import TransactionItem from '../components/TransactionItem';
import { Underline } from '../components/Field';
import { useMe, useTransactions } from '../hooks/queries';
import { searchTermAtom } from '../lib/atoms';
import { formatMoney, monthSummary } from '../lib/summary';
import tw from '../lib/tw';

export default function Details() {
  const { data: me } = useMe();
  const { data: transactions = [] } = useTransactions();
  const term = useAtomValue(searchTermAtom).trim().toLowerCase();
  const results = term ? transactions.filter((t) => t.description.toLowerCase().includes(term)) : transactions;
  const { remaining } = monthSummary(transactions, me?.budget ?? 0);

  return (
    <SafeAreaView style={tw`flex-1 items-center`}>
      <Header title="Details" left={{ icon: 'left', label: 'Back', onPress: () => router.back() }} />

      <View style={tw`flex-row justify-between w-[70%] mb-4`}>
        <Text style={tw`text-[13px] font-bold text-ink`}>Left this month</Text>
        <Text style={tw`text-[13px] font-bold text-ink`}>{formatMoney(remaining)}</Text>
      </View>
      <Underline width="w-[290px]" />

      <View style={tw`my-4`}>
        <SearchBar />
      </View>

      <FlatList
        style={tw`flex-1 w-full`}
        data={results}
        keyExtractor={(t) => t._id}
        renderItem={({ item }) => <TransactionItem item={item} />}
        ListEmptyComponent={<Text style={tw`text-xs font-bold text-faint text-center mt-6`}>Nothing found</Text>}
      />
    </SafeAreaView>
  );
}
