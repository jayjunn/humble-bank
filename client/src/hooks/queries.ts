import { useMutation, useQuery } from '@tanstack/react-query';
import { useAtomValue } from 'jotai';
import { api } from '../lib/api';
import { tokenAtom } from '../lib/atoms';
import { keys } from '../lib/queryClient';
import { formatMoney } from '../lib/summary';
import type { Currency, Profile, Transaction, TransactionInput } from '../lib/types';

export const useMe = () => {
  const token = useAtomValue(tokenAtom);
  return useQuery<Profile>({ queryKey: keys.me, queryFn: api.me, enabled: !!token });
};

export const useTransactions = () => {
  const token = useAtomValue(tokenAtom);
  return useQuery<Transaction[]>({ queryKey: keys.transactions, queryFn: api.transactions, enabled: !!token });
};

// mutationFn and optimistic handlers come from the defaults in lib/queryClient.
export const useCreateTransaction = () => useMutation<Transaction, Error, TransactionInput>({ mutationKey: ['transactions', 'create'] });
export const useUpdateTransaction = () =>
  useMutation<Transaction, Error, Partial<TransactionInput> & { id: string }>({ mutationKey: ['transactions', 'update'] });
export const useDeleteTransaction = () => useMutation<void, Error, string>({ mutationKey: ['transactions', 'delete'] });
export const useSetBudget = () => useMutation<Profile, Error, number>({ mutationKey: ['me', 'budget'] });
export const useSetCurrency = () => useMutation<Profile, Error, Currency>({ mutationKey: ['me', 'currency'] });

// Formats amounts in the signed-in user's currency.
export const useMoney = () => {
  const currency = useMe().data?.currency ?? 'GBP';
  return (n: number) => formatMoney(n, currency);
};
