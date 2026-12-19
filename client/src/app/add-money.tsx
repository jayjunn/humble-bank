import React from 'react';
import TransactionForm from '../components/TransactionForm';
import { useCreateTransaction } from '../hooks/queries';

export default function AddMoney() {
  const { mutate } = useCreateTransaction();
  return <TransactionForm title="Add Money" isSpending={false} onSubmit={(input) => mutate(input)} />;
}
