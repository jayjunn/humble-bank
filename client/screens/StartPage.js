import React, { useState } from 'react';
import { StyleSheet, SafeAreaView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import MoneyInput from '../src/components/MoneyInput';
import Button from '../src/components/Button';
import Header from '../src/components/Header';
import { createTransaction } from '../src/api';

export default function StartPage({ navigation }) {
  const [budget, setBudget] = useState('');

  const save = async () => {
    if (!budget) return alert('Please add your goal');
    if (!(Number(budget) > 0)) return alert('Please check your goal again');
    await createTransaction({ account_balance: Number(budget), amount: 0 });
    navigation.navigate('Home');
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header />
      <MoneyInput
        label="What's the most you want to spend?"
        placeholder="Set your goal"
        value={budget}
        onChangeText={setBudget}
        keyboardType="numeric"
      />
      <Button label="Enter" onPress={() => save().catch(console.warn)} />
      <StatusBar style="auto" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, marginTop: 100, alignItems: 'center', justifyContent: 'center' },
});
