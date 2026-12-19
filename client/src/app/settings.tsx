import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Button from '../components/Button';
import Header from '../components/Header';
import Field from '../components/Field';
import SuccessOverlay from '../components/SuccessOverlay';
import { useMe, useSetBudget } from '../hooks/queries';
import { useAuth } from '../hooks/useAuth';
import { notify } from '../lib/confirm';
import { formatMoney } from '../lib/summary';
import tw, { cardShadow } from '../lib/tw';

export default function Settings() {
  const { data: me } = useMe();
  const { mutate } = useSetBudget();
  const { signOut } = useAuth();
  const [amount, setAmount] = useState('');
  const [success, setSuccess] = useState(false);

  const save = () => {
    if (!(Number(amount) > 0)) return notify('Please enter a goal above 0');
    mutate(Number(amount));
    setSuccess(true);
    setTimeout(() => router.back(), 700);
  };

  return (
    <SafeAreaView style={tw`flex-1 items-center`}>
      <SuccessOverlay visible={success} />
      <Header title="Settings" left={{ icon: 'left', label: 'Back', onPress: () => router.back() }} />

      <View style={[tw`items-center bg-primary p-[50px] mt-4 mb-16 rounded-tl-[70px] rounded-tr rounded-b`, cardShadow, { shadowRadius: 1.41 }]}>
        <Text style={tw`text-xs font-bold text-white pb-5`}>Your monthly budget goal</Text>
        <Text style={tw`text-2xl font-bold text-white`}>{me?.budget != null ? formatMoney(me.budget) : '–'}</Text>
      </View>

      <Field label="Change it to" placeholder="£" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" />
      <View style={tw`gap-4 mt-6`}>
        <Button label="Save your change" onPress={save} />
        <Button label="Log out" variant="ghost" onPress={signOut} />
      </View>
      <Text style={tw`text-xs font-bold text-faint mt-6`}>{me?.email}</Text>
    </SafeAreaView>
  );
}
