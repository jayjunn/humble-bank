import React, { useState } from 'react';
import { Alert, SafeAreaView, View } from 'react-native';
import useAppNavigation from '../hooks/useAppNavigation';
import Button from './Button';
import Header from './Header';
import MoneyInput from './MoneyInput';
import DatePickerField from './DatePickerField';
import SuccessOverlay from './SuccessOverlay';
import { useCreateTransaction } from '../hooks/useTransactions';
import useSuccessRedirect from '../hooks/useSuccessRedirect';
import tw from '../tw';

type Props = {
  title: string;
  amountLabel: string;
  descriptionPlaceholder: string;
  isSpending?: boolean;
};

// Shared form for AddMoney / AddSpend. Spending is stored as a negative amount.
export default function TransactionForm({ title, amountLabel, descriptionPlaceholder, isSpending }: Props) {
  const navigation = useAppNavigation();
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date());
  const [success, finish] = useSuccessRedirect();
  const { mutate: create, isLoading } = useCreateTransaction();

  const save = () => {
    if (!amount || !description) return Alert.alert('Please fill up inputs');
    create(
      {
        amount: isSpending ? -Number(amount) : Number(amount),
        created: date,
        description,
        ...(isSpending ? { spending: true } : { addMoney: true }),
      },
      { onSuccess: finish }
    );
  };

  return (
    <SafeAreaView style={tw`flex-1 items-center justify-center`}>
      <SuccessOverlay visible={success} />
      <Header title={title} icon="home" onIconPress={() => navigation.navigate('Home')} />

      <View style={tw`items-center mt-[34%]`}>
        <MoneyInput label={amountLabel} placeholder="£" value={amount} onChangeText={setAmount} keyboardType="numeric" />
        <MoneyInput label="Description?" placeholder={descriptionPlaceholder} value={description} onChangeText={setDescription} />
        <DatePickerField value={date} onChange={setDate} />
      </View>

      <Button label="Save" onPress={save} disabled={isLoading} />
    </SafeAreaView>
  );
}
