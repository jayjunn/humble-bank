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
    <View style={[tw`mx-5 mb-4 p-4 bg-surface border border-line rounded-2xl`, shadow]}>
      <View style={tw`flex-row items-center mb-3`}>
        <IconBadge name="mail" color="#8C5258" size={30} />
        <View style={tw`flex-1 ml-2.5`}>
          <Text style={tw`text-[12.5px] font-semi text-ink`}>Gmail receipts</Text>
          <Text style={tw`text-[10px] font-medium text-muted mt-0.5`}>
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
        <Animated.View entering={FadeInDown.springify().damping(16)} style={[tw`mx-5 mb-5 rounded-2xl`, glow]}>
          <LinearGradient
            colors={GRADIENT}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
              tw`rounded-2xl p-5 overflow-hidden`,
              { borderWidth: 1, borderColor: 'rgba(197, 164, 109, 0.30)' },
            ]}
          >
            <View
              style={[
                tw`absolute -right-10 -bottom-10 w-32 h-32 rounded-full`,
                { borderWidth: 1, borderColor: 'rgba(197, 164, 109, 0.18)', backgroundColor: 'rgba(197, 164, 109, 0.05)' },
              ]}
            />
            <Text style={tw`text-[9px] font-semi text-accent-soft uppercase tracking-[1.4px]`}>Monthly budget goal</Text>
            <Text style={tw`text-[26px] font-semi text-white mt-1 tracking-tight`}>
              {me?.budget != null ? money(me.budget) : '–'}
            </Text>
            <Text style={tw`text-[10.5px] font-medium text-white/65 mt-2.5`}>{me?.email}</Text>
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
