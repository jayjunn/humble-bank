import React from 'react';
import { Text, View } from 'react-native';
import PressableScale from './PressableScale';
import { Label } from './Field';
import { IconBadge } from './Icon';
import { CategoryId, SPEND_CATEGORIES } from '../lib/categories';
import { haptics } from '../lib/haptics';
import tw from '../lib/tw';

type Props = { value: CategoryId; onChange: (id: CategoryId) => void };

export default function CategoryPicker({ value, onChange }: Props) {
  return (
    <View style={tw`w-full max-w-[320px] self-center mb-5`}>
      <Label>Category</Label>
      <View style={tw`flex-row flex-wrap gap-2`}>
        {SPEND_CATEGORIES.map((c) => {
          const selected = c.id === value;
          return (
            <PressableScale
              key={c.id}
              accessibilityRole="radio"
              accessibilityLabel={c.label}
              accessibilityState={{ selected }}
              onPress={() => {
                haptics.tap();
                onChange(c.id);
              }}
              style={tw.style(
                'w-[74px] items-center py-2.5 rounded-2xl border',
                selected ? 'bg-primary-soft border-primary' : 'bg-surface border-line'
              )}
            >
              <IconBadge name={c.icon} color={c.color} size={34} />
              <Text style={tw.style('text-[11px] mt-1.5', selected ? 'font-heavy text-primary' : 'font-semi text-body')}>{c.label}</Text>
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}
