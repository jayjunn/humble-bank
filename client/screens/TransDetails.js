import React, { useState } from 'react';
import { Text, View, SafeAreaView, StyleSheet, FlatList } from 'react-native';
import SearchBar from '../src/components/SearchBar';
import TransactionItem from '../src/components/TransactionItem';
import DivideLine from '../src/components/DivideLine';
import Header from '../src/components/Header';
import { font } from '../src/styles';
import { deleteTransaction } from '../src/api';

export default function TransDetails({ route, navigation }) {
  const [transactions, setTransactions] = useState(route.params.transactions);
  const [balance, setBalance] = useState(route.params.balance);
  const [searchTerm, setSearchTerm] = useState('');

  const term = searchTerm.toLowerCase();
  const results = transactions.filter((t) => !term || (t.description || '').toLowerCase().includes(term));

  const remove = async (item) => {
    await deleteTransaction(item._id);
    setTransactions((list) => list.filter((t) => t._id !== item._id));
    setBalance((b) => b - item.amount);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Details" icon="home" onIconPress={() => navigation.navigate('Home')} />

      <View style={styles.balanceRow}>
        <Text style={font.lighterPrimary}>Remaining Balance</Text>
        <Text style={font.lighterPrimary}>{`£ ${balance}`}</Text>
      </View>

      <View style={{ marginTop: 10, marginBottom: 14 }}>
        <DivideLine />
      </View>

      <SearchBar value={searchTerm} onChangeText={setSearchTerm} />

      <View style={{ height: 500 }}>
        <FlatList
          data={results}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => <TransactionItem item={item} onDelete={(t) => remove(t).catch(console.warn)} />}
        />
      </View>
      <DivideLine />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'column', alignItems: 'center', justifyContent: 'center' },
  balanceRow: { flexDirection: 'row', justifyContent: 'space-between', width: '70%', marginBottom: 24 },
});
