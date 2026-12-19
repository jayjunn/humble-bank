import React, { useState } from 'react';
import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Button from '../components/Button';
import Field from '../components/Field';
import { useSetBudget } from '../hooks/queries';
import { notify } from '../lib/confirm';
import tw from '../lib/tw';

// First run only: the index gate sends users here while they have no budget.
export default function Setup() {
  const [budget, setBudget] = useState('');
  const { mutate } = useSetBudget();

  const save = () => {
    if (!(Number(budget) > 0)) return notify('Please enter a goal above 0');
    mutate(Number(budget));
    router.replace('/home');
  };

  return (
    <SafeAreaView style={tw`flex-1 items-center justify-center gap-10`}>
      <Text style={tw`text-xl font-bold text-ink`}>Set your monthly goal</Text>
      <Field label="What's the most you want to spend a month?" placeholder="£" value={budget} onChangeText={setBudget} keyboardType="decimal-pad" />
      <Button label="Start" onPress={save} />
    </SafeAreaView>
  );
}
