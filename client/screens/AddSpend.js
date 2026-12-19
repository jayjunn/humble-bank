import React from 'react';
import TransactionForm from '../src/components/TransactionForm';

export default function AddSpend({ navigation }) {
  return (
    <TransactionForm
      navigation={navigation}
      title="Add Spending"
      amountLabel="How much did you spend?"
      descriptionPlaceholder="eg. Spotify subscription"
      isSpending
    />
  );
}
