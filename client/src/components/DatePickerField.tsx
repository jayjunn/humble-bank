import React, { useState } from 'react';
import { Text, TextInput, TouchableOpacity } from 'react-native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import DivideLine from './DivideLine';
import tw from '../tw';
import { formatDate } from '../utils';

type Props = { value: Date; onChange: (date: Date) => void };

export default function DatePickerField({ value, onChange }: Props) {
  const [visible, setVisible] = useState(false);

  return (
    <>
      <Text style={tw`text-xs font-bold text-ink`}>Pick your date</Text>
      <TouchableOpacity onPress={() => setVisible(true)}>
        <TextInput
          pointerEvents="none"
          editable={false}
          style={tw`text-base h-[50px] w-[260px] opacity-40 p-2 mb-[-3px] text-center`}
          value={formatDate(value)}
        />
        <DivideLine width="w-60" />
        <DateTimePickerModal
          headerTextIOS="click to change the date"
          isVisible={visible}
          mode="date"
          date={value}
          onConfirm={(date) => {
            onChange(date);
            setVisible(false);
          }}
          onCancel={() => setVisible(false)}
          textColor="black"
          isDarkModeEnabled={false}
        />
      </TouchableOpacity>
    </>
  );
}
