import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { colors, font } from '../styles';
import { formatDate } from '../utils';

export default function DatePickerField({ value, onChange }) {
  const [visible, setVisible] = useState(false);

  return (
    <>
      <Text style={font.primary}>Pick your date</Text>
      <TouchableOpacity onPress={() => setVisible(true)}>
        <TextInput
          pointerEvents="none"
          editable={false}
          style={styles.input}
          placeholderTextColor={colors.muted}
          value={formatDate(value)}
        />
        <View style={styles.line} />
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

const styles = StyleSheet.create({
  input: {
    fontSize: 16,
    height: 50,
    width: 260,
    opacity: 0.4,
    padding: 8,
    marginBottom: -3,
    textAlign: 'center',
  },
  line: { marginTop: -2, borderWidth: 0.5, width: 240, opacity: 0.5, margin: 10 },
});
