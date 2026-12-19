import React from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';
import { router } from 'expo-router';
import { useAtomValue } from 'jotai';
import Header from '../components/Header';
import SearchBar from '../components/SearchBar';
import TransactionItem from '../components/TransactionItem';
import { Icon } from '../components/Icon';
import { useMe, useTransactions, useMoney } from '../hooks/queries';
import { searchTermAtom } from '../lib/atoms';
import { monthSummary } from '../lib/summary';
import tw from '../lib/tw';

export default function Details() {
  const money = useMoney();
  const { data: me } = useMe();
  const { data: transactions = [] } = useTransactions();
  const term = useAtomValue(searchTermAtom).trim().toLowerCase();
  const results = term ? transactions.filter((t) => t.description.toLowerCase().includes(term)) : transactions;
  const { remaining } = monthSummary(transactions, me?.budget ?? 0);

  return (
    <SafeAreaView style={tw`flex-1`} edges={['top']}>
      <Header title="All transactions" left={{ icon: 'left', label: 'Back', onPress: () => router.back() }} />

      <View style={tw`flex-row justify-between items-center px-5 mb-4`}>
        <Text style={tw`text-sm font-semi text-muted`}>Left this month</Text>
        <Text style={tw`text-base font-heavy text-ink`}>{money(remaining)}</Text>
      </View>

      <SearchBar />

      <Animated.FlatList
        style={tw`flex-1 mt-4`}
        data={results}
        keyExtractor={(t) => t._id}
        renderItem={({ item, index }) => <TransactionItem item={item} index={index} />}
        itemLayoutAnimation={LinearTransition.springify().damping(18)}
        contentContainerStyle={tw`pb-10`}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <Animated.View entering={FadeIn} style={tw`items-center mt-10`}>
            <Icon name="search" color={tw.color('faint')} size={28} />
            <Text style={tw`text-sm font-medium text-muted mt-2`}>Nothing found</Text>
          </Animated.View>
        }
      />
    </SafeAreaView>
  );
}
