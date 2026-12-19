import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Icon } from './Icon';
import { CategoryId, SPEND_CATEGORIES } from '../lib/categories';
import tw from '../lib/tw';

type Props = { value: CategoryId; onChange: (id: CategoryId) => void };

export default function CategoryPicker({ value, onChange }: Props) {
  return (
    <View style={tw`items-center mb-5 w-full`}>
      <Text style={tw`text-xs font-bold text-ink mb-2.5`}>Category</Text>
      <View style={tw`flex-row flex-wrap justify-center gap-2 px-8`}>
        {SPEND_CATEGORIES.map((c) => {
          const selected = c.id === value;
          return (
            <Pressable
              key={c.id}
              accessibilityRole="radio"
              accessibilityLabel={c.label}
              accessibilityState={{ selected }}
              onPress={() => onChange(c.id)}
              style={tw.style('flex-row items-center gap-1.5 px-3 py-2 rounded-full border', selected ? 'bg-primary border-primary' : 'border-edge')}
            >
              <Icon name={c.icon} size={14} color={selected ? 'white' : c.color} />
              <Text style={tw.style('text-xs font-bold', selected ? 'text-white' : 'text-ink')}>{c.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
