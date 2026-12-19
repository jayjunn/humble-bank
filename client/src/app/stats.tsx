import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Header from '../components/Header';
import DonutChart from '../components/charts/DonutChart';
import MonthlyBarChart from '../components/charts/MonthlyBarChart';
import { useMe, useTransactions } from '../hooks/queries';
import { monthlySpending, spendingByCategory } from '../lib/summary';
import tw from '../lib/tw';

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <View style={tw`w-full items-center mb-12`}>
    <Text style={tw`self-start px-10 text-xs font-bold text-ink mb-5`}>{title}</Text>
    {children}
  </View>
);

export default function Stats() {
  const { data: me } = useMe();
  const { data: transactions = [] } = useTransactions();
  const byCategory = spendingByCategory(transactions);

  return (
    <SafeAreaView style={tw`flex-1`}>
      <Header title="Statistics" left={{ icon: 'left', label: 'Back', onPress: () => router.back() }} />
      <ScrollView contentContainerStyle={tw`pb-10`}>
        <Section title="This month by category">
          {byCategory.length ? (
            <DonutChart data={byCategory} />
          ) : (
            <Text style={tw`text-xs font-bold text-faint`}>No spending this month yet</Text>
          )}
        </Section>
        <Section title="Last 6 months">
          <MonthlyBarChart data={monthlySpending(transactions)} budget={me?.budget ?? null} />
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}
