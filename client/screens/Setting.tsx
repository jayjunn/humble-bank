import React, { useState } from 'react';
import { Alert, SafeAreaView, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Button from '../src/components/Button';
import Header from '../src/components/Header';
import MoneyInput from '../src/components/MoneyInput';
import SuccessOverlay from '../src/components/SuccessOverlay';
import { useTransactions, useUpdateBudget } from '../src/hooks/useTransactions';
import useSuccessRedirect from '../src/hooks/useSuccessRedirect';
import { RootStackParamList } from '../src/types';
import tw, { cardShadow } from '../src/tw';

type Props = NativeStackScreenProps<RootStackParamList, 'Setting'>;

export default function Setting({ navigation }: Props) {
  const budget = useTransactions().data?.budget;
  const [amount, setAmount] = useState('');
  const [success, finish] = useSuccessRedirect(1200);
  const { mutate: update, isLoading } = useUpdateBudget();

  const save = () => {
    if (!amount) return Alert.alert('Please fill up inputs');
    if (budget) update({ id: budget._id, amount: Number(amount) }, { onSuccess: finish });
  };

  return (
    <SafeAreaView style={tw`flex-1 items-center justify-center`}>
      <SuccessOverlay visible={success} />
      <Header title="Setting" icon="home" onIconPress={() => navigation.navigate('Home')} />

      <View
        style={[
          tw`justify-center items-center bg-primary p-[50px] mt-[30px] mb-[100px] rounded-tl-[70px] rounded-tr rounded-b`,
          cardShadow,
          { shadowRadius: 1.41 },
        ]}
      >
        <Text style={tw`text-xs font-bold text-white pb-5`}>Your current budget goal</Text>
        <Text style={tw`text-2xl font-bold text-white`}>{`£ ${budget?.account_balance ?? ''}`}</Text>
      </View>

      <MoneyInput label="Change it to" placeholder="£" value={amount} onChangeText={setAmount} keyboardType="numeric" />
      <Button label="Save your change" onPress={save} disabled={isLoading} />
    </SafeAreaView>
  );
}
