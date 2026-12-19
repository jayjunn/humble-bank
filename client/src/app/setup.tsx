import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { router } from 'expo-router';
import Button from '../components/Button';
import { AmountInput } from '../components/Field';
import CurrencyPicker from '../components/CurrencyPicker';
import { useMe, useSetBudget, useSetCurrency } from '../hooks/queries';
import { notify } from '../lib/confirm';
import { haptics } from '../lib/haptics';
import { currencySymbol } from '../lib/summary';
import tw from '../lib/tw';

// First run only: the index gate sends users here while they have no budget.
export default function Setup() {
  const { data: me } = useMe();
  const [budget, setBudget] = useState('');
  const { mutate: saveBudget } = useSetBudget();
  const { mutate: saveCurrency } = useSetCurrency();
  const currency = me?.currency ?? 'GBP';

  const save = () => {
    if (!(Number(budget) > 0)) return notify('Please enter a goal above 0');
    saveBudget(Number(budget));
    haptics.success();
    router.replace('/home');
  };

  return (
    <SafeAreaView style={tw`flex-1 justify-center px-5`}>
      <Animated.View entering={FadeInDown.springify().damping(16)} style={tw`items-center mb-8`}>
        <Text style={tw`text-2xl font-black text-ink text-center`}>Set your monthly goal</Text>
        <Text style={tw`text-sm font-medium text-muted mt-2 text-center`}>
          {"We'll show how much is left and what you can spend each day."}
        </Text>
      </Animated.View>
      <Animated.View entering={FadeInDown.delay(100).springify().damping(16)}>
        <CurrencyPicker value={currency} onChange={(c) => saveCurrency(c)} />
        <AmountInput label="Most you want to spend a month" value={budget} onChangeText={setBudget} symbol={currencySymbol(currency)} />
        <View style={tw`mt-2`}>
          <Button label="Start" onPress={save} />
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}
