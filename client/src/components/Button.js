import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { colors, font } from '../styles';

export default function Button({ label, onPress }) {
  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.button} onPress={onPress}>
        <Text style={font.midWhite}>{label}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  button: {
    width: 200,
    height: 60,
    backgroundColor: colors.primary,
    borderRadius: 55,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
