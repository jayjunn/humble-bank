import React from 'react';
import { Text, View, SafeAreaView, TouchableOpacity, FlatList } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Header from '../src/components/Header';
import BalanceCard from '../src/components/BalanceCard';
import TransactionItem from '../src/components/TransactionItem';
import { IconButton, PlainIcon } from '../src/components/Icon';
import { useTransactions } from '../src/hooks/useTransactions';
import { RootStackParamList } from '../src/types';
import tw from '../src/tw';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

const ACTIONS = [
  { label: 'Add Spend', icon: 'tago', screen: 'AddSpend' },
  { label: 'Add Money', icon: 'plussquare', screen: 'AddMoney' },
] as const;

export default function Home({ navigation }: Props) {
  const { data } = useTransactions();

  return (
    <SafeAreaView>
      <Header title="Home" icon="setting" onIconPress={() => data?.budget && navigation.navigate('Setting')} />

      <BalanceCard balance={data?.balance ?? 0} />

      <View style={tw`mt-[60px] flex-row justify-evenly`}>
        {ACTIONS.map(({ label, icon, screen }) => (
          <TouchableOpacity key={screen} onPress={() => navigation.navigate(screen)}>
            <View style={tw`items-center`}>
              <IconButton name={icon} />
              <Text style={tw`text-xs font-bold text-ink pt-2.5`}>{label}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      <View style={tw`mt-10 mb-2.5 flex-row items-center justify-between p-[5px] px-10`}>
        <Text style={tw`text-xs font-bold text-ink`}>Recent Activities</Text>
        <TouchableOpacity onPress={() => navigation.navigate('TransDetails')}>
          <PlainIcon name="bars" />
        </TouchableOpacity>
      </View>

      <View style={tw`h-[270px]`}>
        <FlatList
          data={data?.transactions}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => <TransactionItem item={item} />}
        />
      </View>
    </SafeAreaView>
  );
}
