import React from 'react';
import { View } from 'react-native';
import dayjs from 'dayjs';
import { Label } from './Field';
import tw from '../lib/tw';

type Props = { value: Date; onChange: (date: Date) => void };

// The native picker has no web build, so use the browser's date input.
export default function DatePickerField({ value, onChange }: Props) {
  return (
    <View style={tw`w-full max-w-[320px] self-center mb-6`}>
      <Label>Date</Label>
      <View style={tw`h-14 px-4 rounded-2xl bg-surface border border-line justify-center`}>
        <input
          type="date"
          aria-label="Date"
          value={dayjs(value).format('YYYY-MM-DD')}
          onChange={(e) => e.target.value && onChange(dayjs(e.target.value).toDate())}
          style={{
            fontFamily: 'Inter_500Medium, system-ui, sans-serif',
            border: 'none',
            outline: 'none',
            fontSize: 16,
            color: tw.color('ink'),
            textAlign: 'left', width: '100%',
            background: 'transparent',
          }}
        />
      </View>
    </View>
  );
}
