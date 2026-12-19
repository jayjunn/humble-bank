import { QueryClient, focusManager, onlineManager } from '@tanstack/react-query';
import { AppState, Platform } from 'react-native';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { api } from './api';
import type { Currency, Profile, Transaction, TransactionInput } from './types';

export const keys = {
  me: ['me'] as const,
  transactions: ['transactions'] as const,
};

// Mutations pause while offline and resume when the connection is back.
onlineManager.setEventListener((setOnline) => NetInfo.addEventListener((s) => setOnline(!!s.isConnected)));

// Refetch when the app comes back to the foreground, e.g. after Apple Pay logged a payment.
if (Platform.OS !== 'web') {
  focusManager.setEventListener((setFocused) => {
    const sub = AppState.addEventListener('change', (state) => setFocused(state === 'active'));
    return () => sub.remove();
  });
}

export const queryClient = new QueryClient({
  defaultOptions: {
    // Show the persisted cache instantly, but always refetch on open/focus: payments can arrive
    // from Gmail or the Shortcuts automation while the app is closed.
    queries: { staleTime: 0, gcTime: 1000 * 60 * 60 * 24 },
  },
});

export const persister = createAsyncStoragePersister({ storage: AsyncStorage });

type Snapshot = { previous?: Transaction[] };

// Optimistic helper: apply `update` to the cached list now, roll back if the request fails.
const optimistic = <V,>(update: (list: Transaction[], vars: V) => Transaction[]) => ({
  onMutate: async (vars: V): Promise<Snapshot> => {
    await queryClient.cancelQueries({ queryKey: keys.transactions });
    const previous = queryClient.getQueryData<Transaction[]>(keys.transactions);
    queryClient.setQueryData<Transaction[]>(keys.transactions, (list = []) => update(list, vars));
    return { previous };
  },
  onError: (_e: unknown, _v: V, context?: Snapshot) => {
    if (context?.previous) queryClient.setQueryData(keys.transactions, context.previous);
  },
  onSettled: () => queryClient.invalidateQueries({ queryKey: keys.transactions }),
});

const byNewest = (list: Transaction[]) => [...list].sort((a, b) => +new Date(b.created) - +new Date(a.created));

// Registered as defaults (not inline) so paused mutations restored from storage still know what to run.
queryClient.setMutationDefaults(['transactions', 'create'], {
  mutationFn: api.createTransaction,
  ...optimistic<TransactionInput>((list, input) => byNewest([{ ...input, _id: `temp-${Date.now()}` }, ...list])),
});

queryClient.setMutationDefaults(['transactions', 'update'], {
  mutationFn: api.updateTransaction,
  ...optimistic<Partial<TransactionInput> & { id: string }>((list, { id, ...input }) =>
    byNewest(list.map((t) => (t._id === id ? { ...t, ...input } : t)))
  ),
});

queryClient.setMutationDefaults(['transactions', 'delete'], {
  mutationFn: api.deleteTransaction,
  ...optimistic<string>((list, id) => list.filter((t) => t._id !== id)),
});

queryClient.setMutationDefaults(['me', 'budget'], {
  mutationFn: api.setBudget,
  onMutate: (budget: number) => {
    queryClient.setQueryData<Profile>(keys.me, (me) => me && { ...me, budget });
  },
  onSettled: () => queryClient.invalidateQueries({ queryKey: keys.me }),
});

queryClient.setMutationDefaults(['me', 'currency'], {
  mutationFn: api.setCurrency,
  onMutate: (currency: Currency) => {
    queryClient.setQueryData<Profile>(keys.me, (me) => me && { ...me, currency });
  },
  onSettled: () => queryClient.invalidateQueries({ queryKey: keys.me }),
});

// Gmail receipt import. Registered here so a sync paused offline can be resumed after a restart.
queryClient.setMutationDefaults(['gmail', 'sync'], {
  mutationFn: api.gmailSync,
  onSettled: () => {
    queryClient.invalidateQueries({ queryKey: keys.transactions });
    queryClient.invalidateQueries({ queryKey: keys.me });
  },
});
