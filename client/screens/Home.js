import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, View, SafeAreaView, TouchableOpacity, FlatList } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Header from '../src/components/Header';
import BalanceCard from '../src/components/BalanceCard';
import TransactionItem from '../src/components/TransactionItem';
import { IconButton, PlainIcon } from '../src/components/Icon';
import { font } from '../src/styles';
import { getTransactions, deleteTransaction } from '../src/api';
import { splitBudget } from '../src/utils';

const ACTIONS = [
  { label: 'Add Spend', icon: 'tago', screen: 'AddSpend' },
  { label: 'Add Money', icon: 'plussquare', screen: 'AddMoney' },
];

export default function Home({ navigation }) {
  const [{ budget, transactions, balance }, setData] = useState(splitBudget([]));

  const load = useCallback(() => {
    getTransactions().then((data) => setData(splitBudget(data))).catch(console.warn);
  }, []);

  useFocusEffect(load);

  const remove = async (item) => {
    await deleteTransaction(item._id);
    load();
  };

  return (
    <SafeAreaView>
      <Header
        title="Home"
        icon="setting"
        onIconPress={() => budget && navigation.navigate('Setting', { budget })}
      />

      <BalanceCard balance={balance} />

      <View style={styles.actions}>
        {ACTIONS.map(({ label, icon, screen }) => (
          <TouchableOpacity key={screen} onPress={() => navigation.navigate(screen)}>
            <View style={{ alignItems: 'center' }}>
              <IconButton name={icon} />
              <Text style={[font.primary, { paddingTop: 10 }]}>{label}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.activitiesBar}>
        <Text style={font.primary}>Recent Activities</Text>
        <TouchableOpacity onPress={() => navigation.navigate('TransDetails', { transactions, balance })}>
          <PlainIcon name="bars" />
        </TouchableOpacity>
      </View>

      <View style={{ height: 270 }}>
        <FlatList
          data={transactions}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => <TransactionItem item={item} onDelete={(t) => remove(t).catch(console.warn)} />}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  actions: { marginTop: 60, flexDirection: 'row', justifyContent: 'space-evenly' },
  activitiesBar: {
    marginTop: 40,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 5,
    paddingHorizontal: 40,
  },
});
