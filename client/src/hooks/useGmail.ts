import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Platform } from 'react-native';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { api, errorMessage } from '../lib/api';
import { keys } from '../lib/queryClient';
import { showToast } from '../lib/toast';
import type { SyncResult } from '../lib/types';

const describe = (r: SyncResult) => {
  if (r.added) return `${r.added} receipt${r.added > 1 ? 's' : ''} added from Gmail`;
  if (r.skippedCurrency) return `No new receipts in your currency (${r.skippedCurrency} skipped)`;
  return 'No new receipts';
};

// Where Google sends the user back after they allow access.
const returnUrl = () => (Platform.OS === 'web' ? `${window.location.origin}/settings` : Linking.createURL('/settings'));

export const gmailResultMessage = (status?: string) =>
  ({ connected: 'Gmail connected. Importing your receipts…', cancelled: 'Gmail connection cancelled', error: "Couldn't connect Gmail" })[
    status ?? ''
  ];

export function useGmail() {
  const queryClient = useQueryClient();

  const sync = useMutation<SyncResult & { transactions: unknown[] }, Error, void>({ mutationKey: ['gmail', 'sync'] });

  const runSync = (opts: { quiet?: boolean } = {}) =>
    sync.mutate(undefined, {
      onSuccess: (r) => (!opts.quiet || r.added) && showToast(describe(r), 'mail'),
      onError: (e) => !opts.quiet && showToast(errorMessage(e), 'warning'),
    });

  const connect = useMutation({
    mutationFn: async () => {
      const redirect = returnUrl();
      const { url } = await api.gmailConnectUrl(redirect);
      if (Platform.OS === 'web') {
        window.location.assign(url); // comes back to /settings?gmail=...
        return undefined;
      }
      const result = await WebBrowser.openAuthSessionAsync(url, redirect);
      return result.type === 'success' ? (Linking.parse(result.url).queryParams?.gmail as string | undefined) : 'cancelled';
    },
    onSuccess: async (status) => {
      if (!status) return;
      showToast(gmailResultMessage(status) ?? '', status === 'connected' ? 'mail' : 'warning');
      if (status === 'connected') {
        await queryClient.invalidateQueries({ queryKey: keys.me });
        runSync();
      }
    },
    onError: (e) => showToast(errorMessage(e), 'warning'),
  });

  const disconnect = useMutation({
    mutationFn: api.gmailDisconnect,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.me });
      showToast('Gmail disconnected');
    },
  });

  return { sync, runSync, connect, disconnect };
}
