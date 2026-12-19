import React, { useState } from 'react';
import { StyleSheet, SafeAreaView, View } from 'react-native';
import Button from './Button';
import Header from './Header';
import MoneyInput from './MoneyInput';
import DatePickerField from './DatePickerField';
import SuccessOverlay from './SuccessOverlay';
import { createTransaction } from '../api';
import useSuccessRedirect from '../useSuccessRedirect';

// Shared form for AddMoney / AddSpend. Spending is stored as a negative amount.
export default function TransactionForm({ navigation, title, amountLabel, descriptionPlaceholder, isSpending }) {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date());
  const [success, finish] = useSuccessRedirect(navigation);

  const save = async () => {
    if (!amount || !description) return alert('Please fill up inputs');
    await createTransaction({
      amount: isSpending ? -Number(amount) : Number(amount),
      created: date,
      description,
      ...(isSpending ? { spending: true } : { addMoney: true }),
    });
    finish();
  };

  return (
    <SafeAreaView style={styles.container}>
      <SuccessOverlay visible={success} />
      <Header title={title} icon="home" onIconPress={() => navigation.navigate('Home')} />

      <View style={styles.form}>
        <MoneyInput label={amountLabel} placeholder="£" value={amount} onChangeText={setAmount} keyboardType="numeric" />
        <MoneyInput label="Description?" placeholder={descriptionPlaceholder} value={description} onChangeText={setDescription} />
        <DatePickerField value={date} onChange={setDate} />
      </View>

      <Button label="Save" onPress={() => save().catch(console.warn)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  form: { alignItems: 'center', marginTop: '34%' },
});
