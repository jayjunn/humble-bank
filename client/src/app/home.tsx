import React, { useCallback } from 'react';
import { RefreshControl, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown, LinearTransition } from 'react-native-reanimated';
import { router, useFocusEffect } from 'expo-router';
import Header from '../components/Header';
import BalanceCard from '../components/BalanceCard';
import TransactionItem from '../components/TransactionItem';
import PressableScale from '../components/PressableScale';
import { Icon, IconBadge } from '../components/Icon';
import { useMe, useTransactions } from '../hooks/queries';
import { useGmail } from '../hooks/useGmail';
import { monthSummary } from '../lib/summary';
import tw, { shadow } from '../lib/tw';

const ACTIONS = [
  { label: 'Add Spend', icon: 'minus', color: '#E5484D', href: '/add-spend' },
  { label: 'Add Money', icon: 'plus', color: '#7B2FF7', href: '/add-money' },
] as const;

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
};

export default function Home() {
  const { data: me } = useMe();
  const { data: transactions = [] } = useTransactions();
  const summary = monthSummary(transactions, me?.budget ?? 0);
  const { runSync, sync } = useGmail();
  const { refetch, isRefetching } = useTransactions();
  const gmail = me?.gmail;

  // Check Gmail for new receipts when Home opens, at most every 5 minutes.
  useFocusEffect(
    useCallback(() => {
      if (!gmail?.connected || sync.isPending) return;
      const last = gmail.lastSyncAt ? Date.parse(gmail.lastSyncAt) : 0;
      if (Date.now() - last > 5 * 60_000) runSync({ quiet: true });
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [gmail?.connected, gmail?.lastSyncAt])
  );

  const refresh = () => {
    refetch();
    if (gmail?.connected) runSync({ quiet: true });
  };

  const ListHeader = (
    <View>
      <Header
        title={greeting()}
        left={{ icon: 'setting', label: 'Settings', onPress: () => router.push('/settings') }}
        right={{ icon: 'pie-chart', label: 'Statistics', onPress: () => router.push('/stats') }}
      />

      <BalanceCard {...summary} />

      <Animated.View entering={FadeInDown.delay(120).springify().damping(16)} style={tw`flex-row gap-3 px-5 mt-5`}>
        {ACTIONS.map(({ label, icon, color, href }) => (
          <PressableScale
            key={href}
            onPress={() => router.push(href)}
            accessibilityRole="button"
            accessibilityLabel={label}
            style={[tw`flex-1 flex-row items-center bg-surface rounded-2xl p-3.5`, shadow]}
          >
            <IconBadge name={icon} color={color} size={38} />
            <Text style={tw`text-sm font-heavy text-ink ml-3`}>{label}</Text>
          </PressableScale>
        ))}
      </Animated.View>

      {me && !gmail?.connected && (
        <Animated.View entering={FadeInDown.delay(180).springify().damping(16)} style={tw`px-5 mt-4`}>
          <PressableScale
            onPress={() => router.push('/settings')}
            accessibilityRole="button"
            accessibilityLabel="Connect Gmail"
            style={tw`flex-row items-center bg-primary-soft rounded-2xl p-3.5`}
          >
            <IconBadge name="mail" color={tw.color('primary')!} size={38} />
            <View style={tw`flex-1 ml-3`}>
              <Text style={tw`text-sm font-heavy text-ink`}>Import receipts from Gmail</Text>
              <Text style={tw`text-xs font-medium text-body mt-0.5`}>Card alerts and receipts, sorted by Gemini</Text>
            </View>
            <Icon name="right" size={14} color={tw.color('primary')} />
          </PressableScale>
        </Animated.View>
      )}

      <View style={tw`mt-7 mb-3 flex-row items-center justify-between px-5`}>
        <View style={tw`flex-row items-center gap-2`}>
          <Text style={tw`text-base font-heavy text-ink`}>Recent activity</Text>
          {sync.isPending && <Text style={tw`text-[11px] font-semi text-muted`}>Checking Gmail…</Text>}
        </View>
        <PressableScale onPress={() => router.push('/details')} accessibilityRole="button" accessibilityLabel="All transactions" hitSlop={12} style={tw`flex-row items-center gap-1`}>
          <Text style={tw`text-xs font-heavy text-primary`}>See all</Text>
          <Icon name="right" size={12} color={tw.color('primary')} />
        </PressableScale>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={tw`flex-1`} edges={['top']}>
      <Animated.FlatList
        data={transactions.slice(0, 20)}
        keyExtractor={(t) => t._id}
        renderItem={({ item, index }) => <TransactionItem item={item} index={index} />}
        itemLayoutAnimation={LinearTransition.springify().damping(18)}
        ListHeaderComponent={ListHeader}
        contentContainerStyle={tw`pb-10`}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refresh} tintColor={tw.color('primary')} />}
        ListEmptyComponent={
          <Animated.View entering={FadeIn} style={tw`items-center mt-8`}>
            <Icon name="inbox" color={tw.color('faint')} size={32} />
            <Text style={tw`text-sm font-medium text-muted mt-2`}>No transactions yet</Text>
          </Animated.View>
        }
      />
    </SafeAreaView>
  );
}
