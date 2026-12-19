import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';
import * as Clipboard from 'expo-clipboard';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Button from './Button';
import { Icon, IconBadge } from './Icon';
import { useMe } from '../hooks/queries';
import { api, API_URL } from '../lib/api';
import { keys } from '../lib/queryClient';
import { confirm } from '../lib/confirm';
import { haptics } from '../lib/haptics';
import { showToast } from '../lib/toast';
import tw, { shadow } from '../lib/tw';

const ENDPOINT = `${API_URL}/capture`;

const STEPS: { title: string; body: string }[] = [
  { title: 'Open Shortcuts → Automation → +', body: 'Choose "Wallet" (called "Transaction" on iOS 17–25), pick your cards, and set it to Run Immediately.' },
  { title: 'Add "Get Contents of URL"', body: 'URL: the endpoint below. Method: POST. Header Authorization: Bearer + your key.' },
  { title: 'Request body (JSON)', body: 'merchant → Shortcut Input › Merchant, amount → Shortcut Input › Amount, card → Shortcut Input › Card.' },
  { title: 'Optional: card app alerts', body: 'On iOS 27 you can also add a Notification automation for your card app and send its text as "text".' },
];

function CopyRow({ label, value, secret }: { label: string; value: string; secret?: boolean }) {
  const [shown, setShown] = useState(!secret);
  return (
    <View style={tw`mb-3`}>
      <Text style={tw`text-[11px] font-semi text-muted uppercase tracking-wider mb-1.5`}>{label}</Text>
      <View style={tw`flex-row items-center bg-chip rounded-xl pl-3 pr-1 py-1`}>
        <Text style={tw`flex-1 text-xs font-medium text-ink`} numberOfLines={1} selectable>
          {shown ? value : `${value.slice(0, 6)}••••••••••••`}
        </Text>
        {secret && (
          <Pressable onPress={() => setShown(!shown)} accessibilityRole="button" accessibilityLabel={shown ? 'Hide key' : 'Show key'} style={tw`p-2`}>
            <Icon name={shown ? 'eye-invisible' : 'eye'} size={16} color={tw.color('muted')} />
          </Pressable>
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Copy ${label}`}
          onPress={async () => {
            await Clipboard.setStringAsync(value);
            haptics.tap();
            showToast(`${label} copied`);
          }}
          style={tw`p-2`}
        >
          <Icon name="copy" size={16} color={tw.color('primary')} />
        </Pressable>
      </View>
    </View>
  );
}

// Pays with Apple Pay → iOS Shortcuts automation → POST /capture → transaction appears in the app.
export default function AutoCaptureCard() {
  const queryClient = useQueryClient();
  const enabled = !!useMe().data?.capture?.enabled;
  const [open, setOpen] = useState(false);
  const key = useQuery({ queryKey: ['capture-key'], queryFn: api.getCaptureKey, enabled: enabled && open });

  const create = useMutation({
    mutationFn: api.createCaptureKey,
    onSuccess: (data) => {
      queryClient.setQueryData(['capture-key'], data);
      queryClient.invalidateQueries({ queryKey: keys.me });
      setOpen(true);
    },
  });

  return (
    <Animated.View layout={LinearTransition.springify().damping(18)} style={[tw`mx-5 mb-6 p-5 bg-surface rounded-3xl`, shadow]}>
      <View style={tw`flex-row items-center mb-4`}>
        <IconBadge name="thunderbolt" color="#F2A600" />
        <View style={tw`flex-1 ml-3`}>
          <Text style={tw`text-base font-heavy text-ink`}>Auto-capture payments</Text>
          <Text style={tw`text-xs font-medium text-muted mt-0.5`}>Apple Pay and card alerts, logged as you pay</Text>
        </View>
      </View>

      {!enabled ? (
        <>
          <Text style={tw`text-xs font-medium text-body mb-4 leading-5`}>
            An iPhone Shortcuts automation sends each Apple Pay payment to Humble Bank, and Gemini files it under the
            right category. Set it up once and you never type a card payment again.
          </Text>
          <Button label={create.isPending ? 'Creating key…' : 'Set up auto-capture'} disabled={create.isPending} onPress={() => create.mutate()} />
        </>
      ) : !open ? (
        <Button label="Show setup" variant="ghost" onPress={() => setOpen(true)} />
      ) : (
        <Animated.View entering={FadeIn}>
          {STEPS.map((s, i) => (
            <View key={s.title} style={tw`flex-row mb-3.5`}>
              <View style={tw`w-6 h-6 rounded-full bg-primary-soft items-center justify-center mr-3 mt-0.5`}>
                <Text style={tw`text-[11px] font-black text-primary`}>{i + 1}</Text>
              </View>
              <View style={tw`flex-1`}>
                <Text style={tw`text-sm font-heavy text-ink`}>{s.title}</Text>
                <Text style={tw`text-xs font-medium text-body mt-0.5 leading-5`}>{s.body}</Text>
              </View>
            </View>
          ))}
          <View style={tw`mt-1`}>
            <CopyRow label="Endpoint" value={ENDPOINT} />
            {key.data ? <CopyRow label="Key" value={key.data.key} secret /> : <Text style={tw`text-xs text-muted mb-3`}>Loading key…</Text>}
          </View>
          <View style={tw`flex-row gap-3 mt-1`}>
            <View style={tw`flex-1`}>
              <Button label="Hide" variant="ghost" onPress={() => setOpen(false)} />
            </View>
            <View style={tw`flex-1`}>
              <Button
                label="New key"
                variant="ghost"
                onPress={() => confirm('Create a new key', 'Your current shortcut will stop working until you paste the new key.', () => create.mutate())}
              />
            </View>
          </View>
        </Animated.View>
      )}
    </Animated.View>
  );
}
