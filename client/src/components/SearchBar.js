import React from 'react';
import { StyleSheet, View, TextInput } from 'react-native';
import { font } from '../styles';
import { PlainIcon } from './Icon';

export default function SearchBar({ value, onChangeText }) {
  return (
    <View style={styles.container}>
      <PlainIcon name="search1" />
      <TextInput
        style={[font.searchBarPlaceholder, styles.input]}
        placeholder="Search..."
        placeholderTextColor="#8B98B1"
        value={value}
        onChangeText={onChangeText}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    width: 310,
    height: 42,
    backgroundColor: '#F9FAFB',
    paddingLeft: 20,
    borderColor: '#D7DCE4',
    borderWidth: 0.5,
    borderRadius: 16,
  },
  input: { marginLeft: 10, flex: 1 },
});
