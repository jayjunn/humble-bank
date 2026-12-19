import React from 'react';
import TransactionForm from '../components/TransactionForm';
import { useCreateTransaction } from '../hooks/queries';

export default function AddSpend() {
  const { mutate } = useCreateTransaction();
  return <TransactionForm title="Add Spending" isSpending onSubmit={(input) => mutate(input)} />;
}
