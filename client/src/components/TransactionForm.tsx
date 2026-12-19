import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Button from './Button';
import Header from './Header';
import Field from './Field';
import DatePickerField from './DatePickerField';
import CategoryPicker from './CategoryPicker';
import SuccessOverlay from './SuccessOverlay';
import type { CategoryId } from '../lib/categories';
import type { TransactionInput } from '../lib/types';
import { notify } from '../lib/confirm';
import tw from '../lib/tw';

type Props = {
  title: string;
  isSpending: boolean;
  initial?: TransactionInput;
  onSubmit: (input: TransactionInput) => void;
  onDelete?: () => void;
};

// Shared by add-money, add-spend and edit. Spending is stored as a negative amount.
export default function TransactionForm({ title, isSpending, initial, onSubmit, onDelete }: Props) {
  const [amount, setAmount] = useState(initial ? String(Math.abs(initial.amount)) : '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [category, setCategory] = useState<CategoryId>(initial?.category ?? (isSpending ? 'food' : 'income'));
  const [date, setDate] = useState(initial ? new Date(initial.created) : new Date());
  const [success, setSuccess] = useState(false);

  const save = () => {
    const value = Number(amount);
    if (!(value > 0) || !description.trim()) return notify('Please enter an amount and a description');
    // Optimistic: the list updates right away, so we can leave without waiting for the server.
    onSubmit({
      amount: isSpending ? -value : value,
      description: description.trim(),
      category: isSpending ? category : 'income',
      created: date.toISOString(),
    });
    setSuccess(true);
    setTimeout(() => router.back(), 700);
  };

  return (
    <SafeAreaView style={tw`flex-1 bg-white`}>
      <SuccessOverlay visible={success} />
      <Header title={title} left={{ icon: 'left', label: 'Back', onPress: () => router.back() }} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={tw`flex-1`}>
        <ScrollView contentContainerStyle={tw`items-center pt-10 pb-10 gap-2`} keyboardShouldPersistTaps="handled">
          <Field
            label={isSpending ? 'How much did you spend?' : 'How much do you want to put in?'}
            placeholder="£"
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
          />
          <Field
            label="Description"
            placeholder={isSpending ? 'eg. Spotify subscription' : 'eg. Refund from Apple'}
            value={description}
            onChangeText={setDescription}
          />
          {isSpending && <CategoryPicker value={category} onChange={setCategory} />}
          <DatePickerField value={date} onChange={setDate} />
          <Button label="Save" onPress={save} />
          {onDelete && <Button label="Delete" variant="ghost" onPress={onDelete} />}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
