import React from 'react';
import TransactionForm from '../src/components/TransactionForm';

export default function AddMoney({ navigation }) {
  return (
    <TransactionForm
      navigation={navigation}
      title="Add Money"
      amountLabel="How much do you want to put?"
      descriptionPlaceholder="ex. Refund from Apple"
    />
  );
}
