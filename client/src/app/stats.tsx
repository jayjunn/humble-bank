import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { router } from 'expo-router';
import Header from '../components/Header';
import DonutChart from '../components/charts/DonutChart';
import MonthlyBarChart from '../components/charts/MonthlyBarChart';
import { PersonaCard, WrappedCard } from '../components/AiInsightsCards';
import { Icon } from '../components/Icon';
import { useMe, useTransactions } from '../hooks/queries';
import { monthlySpending, spendingByCategory } from '../lib/summary';
import tw, { shadow } from '../lib/tw';

const Card = ({ title, index, children }: { title: string; index: number; children: React.ReactNode }) => (
  <Animated.View entering={FadeInDown.delay(index * 100).springify().damping(16)} style={[tw`mx-5 mb-4 p-4 bg-surface border border-line rounded-2xl`, shadow]}>
    <Text style={tw`text-[9.5px] font-semi text-muted uppercase tracking-[1.3px] mb-4`}>{title}</Text>
    {children}
  </Animated.View>
);

export default function Stats() {
  const { data: me } = useMe();
  const { data: transactions = [] } = useTransactions();
  const byCategory = spendingByCategory(transactions);

  return (
    <SafeAreaView style={tw`flex-1`} edges={['top']}>
      <Header title="Statistics" left={{ icon: 'left', label: 'Back', onPress: () => router.back() }} />
      <ScrollView contentContainerStyle={tw`pb-10`}>
        <Card title="This month by category" index={0}>
          {byCategory.length ? (
            <DonutChart data={byCategory} />
          ) : (
            <View style={tw`items-center py-6`}>
              <Icon name="pie-chart" color={tw.color('faint')} size={28} />
              <Text style={tw`text-sm font-medium text-muted mt-2`}>No spending this month yet</Text>
            </View>
          )}
        </Card>
        <Card title="Last 6 months" index={1}>
          <MonthlyBarChart data={monthlySpending(transactions)} budget={me?.budget ?? null} />
        </Card>
        <PersonaCard />
        <WrappedCard />
      </ScrollView>
    </SafeAreaView>
  );
}
