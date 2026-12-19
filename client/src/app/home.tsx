import React from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Header from '../components/Header';
import BalanceCard from '../components/BalanceCard';
import TransactionItem from '../components/TransactionItem';
import { Icon, IconButton } from '../components/Icon';
import { useMe, useTransactions } from '../hooks/queries';
import { monthSummary } from '../lib/summary';
import tw from '../lib/tw';

const ACTIONS = [
  { label: 'Add Spend', icon: 'tag', href: '/add-spend' },
  { label: 'Add Money', icon: 'plus-square', href: '/add-money' },
] as const;

export default function Home() {
  const { data: me } = useMe();
  const { data: transactions = [] } = useTransactions();
  const summary = monthSummary(transactions, me?.budget ?? 0);

  return (
    <SafeAreaView style={tw`flex-1`}>
      <Header
        title="Home"
        left={{ icon: 'setting', label: 'Settings', onPress: () => router.push('/settings') }}
        right={{ icon: 'pie-chart', label: 'Statistics', onPress: () => router.push('/stats') }}
      />

      <BalanceCard {...summary} />

      <View style={tw`mt-10 flex-row justify-evenly`}>
        {ACTIONS.map(({ label, icon, href }) => (
          <Pressable key={href} onPress={() => router.push(href)} accessibilityRole="button" style={tw`items-center`}>
            <IconButton name={icon} />
            <Text style={tw`text-xs font-bold text-ink pt-2.5`}>{label}</Text>
          </Pressable>
        ))}
      </View>

      <View style={tw`mt-8 mb-2.5 flex-row items-center justify-between px-10`}>
        <Text style={tw`text-xs font-bold text-ink`}>Recent Activities</Text>
        <Pressable onPress={() => router.push('/details')} accessibilityLabel="All transactions" hitSlop={12}>
          <Icon name="bars" />
        </Pressable>
      </View>

      <FlatList
        style={tw`flex-1`}
        data={transactions.slice(0, 20)}
        keyExtractor={(t) => t._id}
        renderItem={({ item }) => <TransactionItem item={item} />}
        ListEmptyComponent={<Text style={tw`text-xs font-bold text-faint text-center mt-6`}>No transactions yet</Text>}
      />
    </SafeAreaView>
  );
}
