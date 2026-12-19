import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import Button, { GRADIENT } from '../components/Button';
import Header from '../components/Header';
import Field from '../components/Field';
import SuccessOverlay from '../components/SuccessOverlay';
import { useMe, useSetBudget } from '../hooks/queries';
import { useAuth } from '../hooks/useAuth';
import { notify } from '../lib/confirm';
import { haptics } from '../lib/haptics';
import { formatMoney } from '../lib/summary';
import tw, { glow } from '../lib/tw';

export default function Settings() {
  const { data: me } = useMe();
  const { mutate } = useSetBudget();
  const { signOut } = useAuth();
  const [amount, setAmount] = useState('');
  const [success, setSuccess] = useState(false);

  const save = () => {
    if (!(Number(amount) > 0)) return notify('Please enter a goal above 0');
    mutate(Number(amount));
    haptics.success();
    setSuccess(true);
    setTimeout(() => router.back(), 750);
  };

  return (
    <SafeAreaView style={tw`flex-1`}>
      <SuccessOverlay visible={success} label="Budget updated" />
      <Header title="Settings" left={{ icon: 'left', label: 'Back', onPress: () => router.back() }} />

      <Animated.View entering={FadeInDown.springify().damping(16)} style={[tw`mx-5 mb-8 rounded-3xl rounded-tl-[60px]`, glow]}>
        <LinearGradient colors={GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={tw`rounded-3xl p-6 rounded-tl-[60px] overflow-hidden`}>
          <View style={tw`absolute -right-10 -bottom-10 w-36 h-36 rounded-full border-[16px] border-white/10`} />
          <Text style={tw`text-xs font-semi text-white/70 uppercase tracking-wider`}>Monthly budget goal</Text>
          <Text style={tw`text-[34px] font-black text-white mt-1`}>{me?.budget != null ? formatMoney(me.budget) : '–'}</Text>
          <Text style={tw`text-xs font-medium text-white/70 mt-3`}>{me?.email}</Text>
        </LinearGradient>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(80).springify().damping(16)} style={tw`px-5`}>
        <Field label="Change it to" placeholder="£" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" />
        <View style={tw`gap-3 mt-2`}>
          <Button label="Save your change" onPress={save} />
          <Button label="Log out" variant="ghost" onPress={signOut} />
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}
