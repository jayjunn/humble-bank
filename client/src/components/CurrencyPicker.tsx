import React from 'react';
import { Text, View } from 'react-native';
import PressableScale from './PressableScale';
import { Label } from './Field';
import { currencySymbol } from '../lib/summary';
import { haptics } from '../lib/haptics';
import { CURRENCIES, Currency } from '../lib/types';
import tw from '../lib/tw';

export default function CurrencyPicker({ value, onChange }: { value: Currency; onChange: (c: Currency) => void }) {
  return (
    <View style={tw`w-full max-w-[320px] self-center mb-5`}>
      <Label>Currency</Label>
      <View style={tw`flex-row gap-2`}>
        {CURRENCIES.map((c) => {
          const selected = c === value;
          return (
            <PressableScale
              key={c}
              accessibilityRole="radio"
              accessibilityLabel={c}
              accessibilityState={{ selected }}
              onPress={() => {
                haptics.tap();
                onChange(c);
              }}
              style={tw.style('flex-1 items-center py-2.5 rounded-2xl border', selected ? 'bg-primary-soft border-primary' : 'bg-surface border-line')}
            >
              <Text style={tw.style('text-base', selected ? 'font-black text-primary' : 'font-heavy text-ink')}>{currencySymbol(c)}</Text>
              <Text style={tw.style('text-[10px] mt-0.5', selected ? 'font-heavy text-primary' : 'font-semi text-muted')}>{c}</Text>
            </PressableScale>
          );
        })}
      </View>
      <Text style={tw`text-[11px] font-medium text-muted mt-2`}>Changes how amounts are shown. Existing amounts are not converted.</Text>
    </View>
  );
}
