import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { IconButton } from './Icon';
import { font } from '../styles';

export default function Header({ title, icon, onIconPress }) {
  return (
    <View style={styles.container}>
      {icon && (
        <TouchableOpacity style={styles.iconButton} onPress={onIconPress}>
          <IconButton name={icon} />
        </TouchableOpacity>
      )}
      <Text style={[font.primary, styles.title]}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  iconButton: { position: 'absolute', left: 20, bottom: 20, padding: 14, zIndex: 1 },
  title: { padding: 30, marginBottom: 24 },
});
