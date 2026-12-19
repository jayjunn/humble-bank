import React from 'react';
import { StyleSheet, View } from 'react-native';
import AntIcon from 'react-native-vector-icons/AntDesign';
import { colors } from '../styles';

export function PlainIcon({ name }) {
  return (
    <View style={styles.center}>
      <AntIcon name={name} size={20} color={colors.text} />
    </View>
  );
}

export function IconButton({ name }) {
  return (
    <View style={[styles.center, styles.bordered]}>
      <AntIcon name={name} size={20} color={colors.text} />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { justifyContent: 'center', alignItems: 'center' },
  bordered: { width: 50, height: 50, borderRadius: 16, borderColor: '#CACBCC', borderWidth: 1.2 },
});
