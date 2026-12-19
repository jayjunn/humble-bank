import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import Header from '../components/Header';
import Button, { GRADIENT } from '../components/Button';
import Field, { AmountInput } from '../components/Field';
import { api } from '../lib/api';
import { useMe } from '../hooks/queries';
import { currencySymbol } from '../lib/summary';
import { notify } from '../lib/confirm';
import { haptics } from '../lib/haptics';
import type { ShouldBuyResponse } from '../lib/types';
import tw, { glow } from '../lib/tw';

const VERDICT_STYLE: Record<ShouldBuyResponse['verdict'], { label: string; color: string }> = {
  buy: { label: 'GO AHEAD', color: '#3D6355' },
  wait: { label: 'WAIT 48H', color: '#C5A46D' },
  pass: { label: 'SKIP IT', color: '#8C5258' },
};

export default function ShouldBuy() {
  const [item, setItem] = useState('');
  const [price, setPrice] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ShouldBuyResponse | null>(null);
  const currency = useMe().data?.currency ?? 'GBP';

  const ask = async () => {
    const value = Number(price);
    if (!item.trim() || !(value > 0)) return notify('Please enter an item and a price');
    setLoading(true);
    try {
      const res = await api.aiShouldBuy(item.trim(), value);
      setResult(res);
      haptics.success();
    } catch {
      notify('Gemini is unavailable right now');
    } finally {
      setLoading(false);
    }
  };

  const verdict = result ? VERDICT_STYLE[result.verdict] : null;

  return (
    <SafeAreaView style={tw`flex-1 bg-canvas`}>
      <Header title="Should I buy this?" left={{ icon: 'close', label: 'Close', onPress: () => router.back() }} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={tw`flex-1`}>
        <ScrollView contentContainerStyle={tw`px-5 pt-4 pb-10`} keyboardShouldPersistTaps="handled">
          <AmountInput label="Price" value={price} onChangeText={setPrice} symbol={currencySymbol(currency)} />
          <Field label="What are you eyeing?" placeholder="eg. Leather cardholder" value={item} onChangeText={setItem} />
          <Button label={loading ? 'Consulting advisor…' : 'Ask Gemini'} disabled={loading} onPress={ask} />

          {result && verdict && (
            <Animated.View entering={FadeInDown.springify().damping(16)} style={[tw`mt-6 rounded-2xl max-w-[320px] w-full self-center`, glow]}>
              <LinearGradient
                colors={GRADIENT}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[tw`rounded-2xl p-5 overflow-hidden`, { borderWidth: 1, borderColor: 'rgba(197, 164, 109, 0.30)' }]}
              >
                <View style={tw`flex-row items-center justify-between mb-3`}>
                  <View style={[tw`px-2.5 py-1 rounded-full`, { backgroundColor: verdict.color }]}>
                    <Text style={tw`text-[9px] font-semi text-white tracking-[1.2px]`}>{verdict.label}</Text>
                  </View>
                  <Text style={tw`text-[10px] font-medium text-accent-soft`}>
                    {`${result.daysOfBudget} days of budget`}
                  </Text>
                </View>
                <Text style={tw`text-[18px] font-semi text-white mb-1.5`}>{result.headline}</Text>
                <Text style={tw`text-[12px] font-medium text-white/80 leading-5`}>{result.reason}</Text>
              </LinearGradient>
            </Animated.View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
