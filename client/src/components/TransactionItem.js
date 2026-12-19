import React from 'react';
import { Text, View, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { PlainIcon } from './Icon';
import { font } from '../styles';
import { formatDate } from '../utils';

const confirmDelete = (onConfirm) =>
  Alert.alert('Confirmation', 'Do you want to remove this transaction?', [
    { text: 'Yes', onPress: onConfirm },
    { text: 'No' },
  ]);

export default function TransactionItem({ item, onDelete }) {
  return (
    <View style={styles.row}>
      <TouchableOpacity onPress={() => confirmDelete(() => onDelete(item))}>
        <View style={styles.icon}>
          <PlainIcon name="isv" />
        </View>
      </TouchableOpacity>

      <View style={styles.info}>
        <Text style={[font.primary, { marginBottom: 3 }]}>{item.description}</Text>
        <Text style={font.date}>{formatDate(item.created)}</Text>
      </View>

      <View style={styles.amount}>
        <Text style={[font.primary, { textAlign: 'center' }]}>£ {item.amount}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    padding: 10,
    paddingHorizontal: 50,
    width: 400,
    marginBottom: 1,
  },
  info: { flex: 4, justifyContent: 'center', width: 200, paddingLeft: 20 },
  icon: {
    padding: 18,
    borderRadius: 14,
    justifyContent: 'center',
    backgroundColor: '#F1F1F1',
    marginLeft: -10,
  },
  amount: { alignItems: 'flex-end', justifyContent: 'center', marginRight: 10 },
});
