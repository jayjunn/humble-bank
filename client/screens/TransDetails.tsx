import React from 'react';
import { Text, View, SafeAreaView, FlatList } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAtomValue } from 'jotai';
import SearchBar from '../src/components/SearchBar';
import TransactionItem from '../src/components/TransactionItem';
import DivideLine from '../src/components/DivideLine';
import Header from '../src/components/Header';
import { useTransactions } from '../src/hooks/useTransactions';
import { searchTermAtom } from '../src/atoms';
import { RootStackParamList } from '../src/types';
import tw from '../src/tw';

type Props = NativeStackScreenProps<RootStackParamList, 'TransDetails'>;

export default function TransDetails({ navigation }: Props) {
  const { data } = useTransactions();
  const term = useAtomValue(searchTermAtom).toLowerCase();
  const results = (data?.transactions ?? []).filter(
    (t) => !term || (t.description ?? '').toLowerCase().includes(term)
  );
  const label = tw`text-[13px] font-bold text-ink`;

  return (
    <SafeAreaView style={tw`flex-col items-center justify-center`}>
      <Header title="Details" icon="home" onIconPress={() => navigation.navigate('Home')} />

      <View style={tw`flex-row justify-between w-[70%] mb-6`}>
        <Text style={label}>Remaining Balance</Text>
        <Text style={label}>{`£ ${data?.balance ?? 0}`}</Text>
      </View>

      <View style={tw`mt-2.5 mb-3.5`}>
        <DivideLine />
      </View>

      <SearchBar />

      <View style={tw`h-[500px]`}>
        <FlatList data={results} keyExtractor={(item) => item._id} renderItem={({ item }) => <TransactionItem item={item} />} />
      </View>
      <DivideLine />
    </SafeAreaView>
  );
}
