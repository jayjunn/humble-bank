import React from 'react';
import { Text, View } from 'react-native';
import dayjs from 'dayjs';
import { Underline } from './Field';
import tw from '../lib/tw';

type Props = { value: Date; onChange: (date: Date) => void };

// The native picker has no web build, so use the browser's date input.
export default function DatePickerField({ value, onChange }: Props) {
  return (
    <View style={tw`items-center mb-5`}>
      <Text style={tw`text-xs font-bold text-ink mb-2.5`}>Date</Text>
      <input
        type="date"
        aria-label="Date"
        value={dayjs(value).format('YYYY-MM-DD')}
        onChange={(e) => e.target.value && onChange(dayjs(e.target.value).toDate())}
        style={{ fontFamily: 'system-ui, -apple-system, sans-serif', border: 'none', fontSize: 16, color: tw.color('ink'), textAlign: 'center', background: 'transparent' }}
      />
      <Underline />
    </View>
  );
}
