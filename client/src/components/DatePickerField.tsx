import React from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Underline } from './Field';
import { formatDate } from '../lib/summary';
import tw from '../lib/tw';

type Props = { value: Date; onChange: (date: Date) => void };

export default function DatePickerField({ value, onChange }: Props) {
  return (
    <View style={tw`items-center mb-5`}>
      <Text style={tw`text-xs font-bold text-ink mb-2.5`}>Date</Text>
      {Platform.OS === 'ios' ? (
        <DateTimePicker value={value} mode="date" display="compact" onChange={(_, d) => d && onChange(d)} />
      ) : (
        <Pressable
          onPress={() => DateTimePickerAndroid.open({ value, mode: 'date', onChange: (_, d) => d && onChange(d) })}
        >
          <Text style={tw`text-base text-ink py-2`}>{formatDate(value)}</Text>
        </Pressable>
      )}
      <Underline />
    </View>
  );
}
