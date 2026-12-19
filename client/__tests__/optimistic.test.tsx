import React from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { queryClient, keys } from '../src/lib/queryClient';
import { useCreateTransaction, useDeleteTransaction } from '../src/hooks/queries';
import { api } from '../src/lib/api';
import type { Transaction } from '../src/lib/types';

jest.mock('../src/lib/api', () => ({
  api: { createTransaction: jest.fn(), deleteTransaction: jest.fn(), transactions: jest.fn() },
}));
const mocked = jest.mocked(api);

const existing: Transaction = { _id: 'a', amount: -5, description: 'Coffee', category: 'cafe', created: '2026-12-01T00:00:00Z' };
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);
const list = () => queryClient.getQueryData<Transaction[]>(keys.transactions);

afterAll(() => queryClient.clear());

beforeEach(() => {
  queryClient.clear();
  queryClient.setQueryData(keys.transactions, [existing]);
  mocked.transactions.mockResolvedValue([existing]);
});

it('shows a new transaction before the server answers', async () => {
  let resolve!: (t: Transaction) => void;
  mocked.createTransaction.mockReturnValue(new Promise((r) => (resolve = r)));
  const { result } = await renderHook(() => useCreateTransaction(), { wrapper });

  await act(async () => result.current.mutate({ amount: -3, description: 'Tea', category: 'cafe', created: '2026-12-05T00:00:00Z' }));

  await waitFor(() => expect(list()?.[0]).toMatchObject({ description: 'Tea', _id: expect.stringMatching(/^temp-/) }));
  await act(async () => resolve({ ...existing, _id: 'b', description: 'Tea' }));
});

it('rolls a delete back when the request fails', async () => {
  let reject!: (e: Error) => void;
  mocked.deleteTransaction.mockReturnValue(new Promise((_, r) => (reject = r)));
  const { result } = await renderHook(() => useDeleteTransaction(), { wrapper });

  await act(async () => result.current.mutate('a'));
  await waitFor(() => expect(list()).toEqual([]));

  await act(async () => reject(new Error('offline')));
  await waitFor(() => expect(list()).toEqual([existing]));
});
