import React, { useState } from 'react';
import { Alert, SafeAreaView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import MoneyInput from '../src/components/MoneyInput';
import Button from '../src/components/Button';
import Header from '../src/components/Header';
import { useCreateTransaction } from '../src/hooks/useTransactions';
import { RootStackParamList } from '../src/types';
import tw from '../src/tw';

type Props = NativeStackScreenProps<RootStackParamList, 'StartPage'>;

export default function StartPage({ navigation }: Props) {
  const [budget, setBudget] = useState('');
  const { mutate: create, isLoading } = useCreateTransaction();

  const save = () => {
    if (!budget) return Alert.alert('Please add your goal');
    if (!(Number(budget) > 0)) return Alert.alert('Please check your goal again');
    create({ account_balance: Number(budget), amount: 0 }, { onSuccess: () => navigation.navigate('Home') });
  };

  return (
    <SafeAreaView style={tw`flex-1 mt-[100px] items-center justify-center`}>
      <Header />
      <MoneyInput
        label="What's the most you want to spend?"
        placeholder="Set your goal"
        value={budget}
        onChangeText={setBudget}
        keyboardType="numeric"
      />
      <Button label="Enter" onPress={save} disabled={isLoading} />
      <StatusBar style="auto" />
    </SafeAreaView>
  );
}
