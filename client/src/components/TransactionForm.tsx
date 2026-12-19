import React, { useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown, FadeOut } from 'react-native-reanimated';
import { router } from 'expo-router';
import Button from './Button';
import Header from './Header';
import PressableScale from './PressableScale';
import { Icon } from './Icon';
import Field, { AmountInput } from './Field';
import DatePickerField from './DatePickerField';
import CategoryPicker from './CategoryPicker';
import SuccessOverlay from './SuccessOverlay';
import { SPEND_CATEGORIES, type CategoryId } from '../lib/categories';
import { api } from '../lib/api';
import { useMe } from '../hooks/queries';
import { currencySymbol } from '../lib/summary';
import type { TransactionInput } from '../lib/types';
import { notify } from '../lib/confirm';
import { haptics } from '../lib/haptics';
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
  // Gemini suggests a category while the user types, until they pick one themselves.
  const [picked, setPicked] = useState(!!initial);
  const [suggested, setSuggested] = useState(false);
  const [quickText, setQuickText] = useState('');
  const [parsing, setParsing] = useState(false);
  const currency = useMe().data?.currency ?? 'GBP';

  const parseQuick = async () => {
    const text = quickText.trim();
    if (!text || parsing) return;
    setParsing(true);
    try {
      const parsed = await api.aiParse(text);
      if (parsed.amount > 0) setAmount(String(parsed.amount));
      if (parsed.description) setDescription(parsed.description);
      if (isSpending && SPEND_CATEGORIES.some((s) => s.id === parsed.category)) {
        setCategory(parsed.category as CategoryId);
        setPicked(true);
      }
      if (parsed.date) {
        const d = new Date(parsed.date);
        if (!Number.isNaN(d.getTime())) setDate(d);
      }
      setQuickText('');
      haptics.tap();
    } catch {
      notify('Could not parse that line — try entering manually');
    } finally {
      setParsing(false);
    }
  };

  useEffect(() => {
    const text = description.trim();
    if (!isSpending || picked || text.length < 2) return;
    let stale = false;
    const timer = setTimeout(() => {
      api
        .suggestCategory(text)
        .then(({ category: c }) => {
          if (stale || !SPEND_CATEGORIES.some((s) => s.id === c)) return;
          setCategory(c as CategoryId);
          setSuggested(true);
        })
        .catch(() => {}); // AI is optional: keep the manual picker if it's unavailable
    }, 600);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [description, isSpending, picked]);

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
    haptics.success();
    setSuccess(true);
    setTimeout(() => router.back(), 750);
  };

  return (
    <SafeAreaView style={tw`flex-1 bg-canvas`}>
      <SuccessOverlay visible={success} />
      <Header title={title} left={{ icon: 'close', label: 'Close', onPress: () => router.back() }} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={tw`flex-1`}>
        <ScrollView contentContainerStyle={tw`px-5 pt-4 pb-10`} keyboardShouldPersistTaps="handled">
          {!initial && (
            <Animated.View
              entering={FadeInDown.springify().damping(16)}
              style={tw`w-full max-w-[320px] self-center mb-5 flex-row items-center bg-surface border border-line rounded-xl px-3 h-10`}
            >
              <TextInput
                style={tw`flex-1 text-[11px] font-medium text-ink`}
                placeholder="Quick log: 어제 점심 11000원 or coffee 4.50"
                placeholderTextColor={tw.color('muted')}
                value={quickText}
                onChangeText={setQuickText}
                onSubmitEditing={parseQuick}
                returnKeyType="go"
              />
              <PressableScale
                onPress={parseQuick}
                disabled={parsing || !quickText.trim()}
                accessibilityRole="button"
                accessibilityLabel="Parse natural language entry"
                style={tw`ml-2 w-7 h-7 rounded-lg bg-primary justify-center items-center`}
              >
                {parsing ? (
                  <ActivityIndicator size="small" color="#DFC9A1" />
                ) : (
                  <Icon name="arrow-right" size={12} color="#DFC9A1" />
                )}
              </PressableScale>
            </Animated.View>
          )}
          <Animated.View entering={FadeInDown.springify().damping(16)}>
            <AmountInput
              label={isSpending ? 'How much did you spend?' : 'How much do you want to put in?'}
              value={amount}
              onChangeText={setAmount}
              symbol={currencySymbol(currency)}
            />
          </Animated.View>
          <Animated.View entering={FadeInDown.delay(60).springify().damping(16)}>
            <Field
              label="Description"
              placeholder={isSpending ? 'eg. Spotify subscription' : 'eg. Refund from Apple'}
              value={description}
              onChangeText={setDescription}
            />
          </Animated.View>
          {isSpending && (
            <Animated.View entering={FadeInDown.delay(120).springify().damping(16)}>
              {suggested && !picked && (
                <Animated.View entering={FadeIn} exiting={FadeOut} style={tw`self-center max-w-[320px] w-full -mb-1`}>
                  <Text style={tw`text-[11px] font-heavy text-primary text-right`}>✨ Suggested by Gemini</Text>
                </Animated.View>
              )}
              <CategoryPicker
                value={category}
                onChange={(c) => {
                  setPicked(true);
                  setCategory(c);
                }}
              />
            </Animated.View>
          )}
          <Animated.View entering={FadeInDown.delay(180).springify().damping(16)}>
            <DatePickerField value={date} onChange={setDate} />
          </Animated.View>
          <View style={tw`gap-3 mt-2`}>
            <Button label="Save" onPress={save} />
            {onDelete && <Button label="Delete" variant="ghost" onPress={onDelete} />}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
