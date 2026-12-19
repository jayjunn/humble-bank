import React from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Label } from './Field';
import { Icon } from './Icon';
import { formatDate } from '../lib/summary';
import tw from '../lib/tw';

type Props = { value: Date; onChange: (date: Date) => void };

export default function DatePickerField({ value, onChange }: Props) {
  return (
    <View style={tw`w-full max-w-[320px] self-center mb-6`}>
      <Label>Date</Label>
      <View style={tw`h-14 px-4 rounded-2xl bg-surface border border-line flex-row items-center justify-between`}>
        <Icon name="calendar" color={tw.color('muted')} size={18} />
        {Platform.OS === 'ios' ? (
          <DateTimePicker value={value} mode="date" display="compact" accentColor={tw.color('primary')} onChange={(_, d) => d && onChange(d)} />
        ) : (
          <Pressable onPress={() => DateTimePickerAndroid.open({ value, mode: 'date', onChange: (_, d) => d && onChange(d) })}>
            <Text style={tw`text-base font-medium text-ink`}>{formatDate(value)}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}
