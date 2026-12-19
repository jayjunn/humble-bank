import React from 'react';
import { StyleSheet, Text, View, TextInput } from 'react-native';
import { colors, font } from '../styles';

export default function MoneyInput({ label, ...inputProps }) {
  return (
    <View style={styles.container}>
      <Text style={font.primary}>{label}</Text>
      <TextInput
        style={styles.input}
        returnKeyType="done"
        placeholderTextColor={colors.muted}
        {...inputProps}
      />
      <View style={styles.line} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', marginBottom: 20 },
  input: {
    marginTop: 10,
    height: 40,
    width: 280,
    padding: 10,
    textAlign: 'center',
    fontSize: 16,
    color: colors.muted,
  },
  line: { marginTop: -2, borderWidth: 0.5, width: 240, opacity: 0.5, margin: 10 },
});
