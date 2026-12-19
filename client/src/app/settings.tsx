import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import Button, { GRADIENT } from '../components/Button';
import Header from '../components/Header';
import Field, { Label } from '../components/Field';
import CurrencyPicker from '../components/CurrencyPicker';
import AutoCaptureCard from '../components/AutoCaptureCard';
import SuccessOverlay from '../components/SuccessOverlay';
import { IconBadge } from '../components/Icon';
import { useMe, useMoney, useSetBudget, useSetCurrency } from '../hooks/queries';
import { gmailResultMessage, useGmail } from '../hooks/useGmail';
import { useAuth } from '../hooks/useAuth';
import { confirm, notify } from '../lib/confirm';
import { haptics } from '../lib/haptics';
import { showToast } from '../lib/toast';
import { formatDate } from '../lib/summary';
import tw, { glow, shadow } from '../lib/tw';

function GmailCard() {
  const { data: me } = useMe();
  const { runSync, sync, connect, disconnect } = useGmail();
  const gmail = me?.gmail;

  return (
    <View style={[tw`mx-5 mb-6 p-5 bg-surface rounded-3xl`, shadow]}>
      <View style={tw`flex-row items-center mb-4`}>
        <IconBadge name="mail" color="#E5484D" />
        <View style={tw`flex-1 ml-3`}>
          <Text style={tw`text-base font-heavy text-ink`}>Gmail receipts</Text>
          <Text style={tw`text-xs font-medium text-muted mt-0.5`}>
            {gmail?.connected ? gmail.email : 'Import receipts and card alerts automatically'}
          </Text>
        </View>
      </View>

      {gmail?.connected ? (
        <>
          <Text style={tw`text-xs font-medium text-muted mb-4`}>
            {gmail.lastSyncAt ? `Last checked ${formatDate(gmail.lastSyncAt)} · syncs when you open the app` : 'Not synced yet'}
          </Text>
          <View style={tw`gap-3`}>
            <Button label={sync.isPending ? 'Checking your inbox…' : 'Sync now'} disabled={sync.isPending} onPress={() => runSync()} />
            <Button
              label="Disconnect Gmail"
              variant="ghost"
              onPress={() => confirm('Disconnect Gmail', 'Already imported transactions stay.', () => disconnect.mutate())}
            />
          </View>
          {sync.isPending && <ActivityIndicator style={tw`mt-3`} color={tw.color('primary')} />}
        </>
      ) : (
        <>
          <Text style={tw`text-xs font-medium text-body mb-4 leading-5`}>
            Humble Bank reads receipts, payment confirmations and card approval emails (read-only) and Gemini turns
            them into transactions with a category.
          </Text>
          <Button label={connect.isPending ? 'Opening Google…' : 'Connect Gmail'} disabled={connect.isPending} onPress={() => connect.mutate()} />
        </>
      )}
    </View>
  );
}

export default function Settings() {
  const money = useMoney();
  const { data: me } = useMe();
  const { mutate: saveBudget } = useSetBudget();
  const { mutate: saveCurrency } = useSetCurrency();
  const { signOut } = useAuth();
  const { runSync } = useGmail();
  const { gmail: gmailStatus } = useLocalSearchParams<{ gmail?: string }>();
  const [amount, setAmount] = useState('');
  const [success, setSuccess] = useState(false);

  // Back from Google's consent screen on web: /settings?gmail=connected
  useEffect(() => {
    const message = gmailResultMessage(gmailStatus);
    if (!message) return;
    showToast(message, gmailStatus === 'connected' ? 'mail' : 'warning');
    router.setParams({ gmail: undefined });
    if (gmailStatus === 'connected') runSync();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gmailStatus]);

  const save = () => {
    if (!(Number(amount) > 0)) return notify('Please enter a goal above 0');
    saveBudget(Number(amount));
    haptics.success();
    setSuccess(true);
    setTimeout(() => router.back(), 750);
  };

  return (
    <SafeAreaView style={tw`flex-1`} edges={['top']}>
      <SuccessOverlay visible={success} label="Budget updated" />
      <Header title="Settings" left={{ icon: 'left', label: 'Back', onPress: () => (router.canGoBack() ? router.back() : router.replace('/home')) }} />

      <ScrollView contentContainerStyle={tw`pb-12`} keyboardShouldPersistTaps="handled">
        <Animated.View entering={FadeInDown.springify().damping(16)} style={[tw`mx-5 mb-6 rounded-3xl rounded-tl-[60px]`, glow]}>
          <LinearGradient colors={GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={tw`rounded-3xl p-6 rounded-tl-[60px] overflow-hidden`}>
            <View style={tw`absolute -right-10 -bottom-10 w-36 h-36 rounded-full border-[16px] border-white/10`} />
            <Text style={tw`text-xs font-semi text-white/70 uppercase tracking-wider`}>Monthly budget goal</Text>
            <Text style={tw`text-[34px] font-black text-white mt-1`}>{me?.budget != null ? money(me.budget) : '–'}</Text>
            <Text style={tw`text-xs font-medium text-white/70 mt-3`}>{me?.email}</Text>
          </LinearGradient>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(60).springify().damping(16)}>
          <GmailCard />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(90).springify().damping(16)}>
          <AutoCaptureCard />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(120).springify().damping(16)} style={tw`px-5`}>
          <Field label="Change budget to" placeholder="0" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" />
          <View style={tw`mb-6`}>
            <Button label="Save budget" onPress={save} />
          </View>
          <CurrencyPicker value={me?.currency ?? 'GBP'} onChange={(c) => saveCurrency(c)} />
          <View style={tw`mt-2 max-w-[320px] w-full self-center`}>
            <Label>Account</Label>
          </View>
          <Button label="Log out" variant="ghost" onPress={signOut} />
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}
