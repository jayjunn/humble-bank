import React from 'react';
import { Text, View } from 'react-native';
import { formatMoney } from '../lib/summary';
import tw, { cardShadow } from '../lib/tw';

type Props = { remaining: number; remainingDays: number; perDay: number };

export default function BalanceCard({ remaining, remainingDays, perDay }: Props) {
  const text = tw`text-xs font-bold text-white`;
  return (
    <View style={tw`items-center`}>
      <View style={[tw`justify-center bg-primary w-[250px] h-[150px] rounded-[10px] mb-[30px] p-[30px]`, cardShadow]}>
        <Text style={text}>Left this month</Text>
        <Text style={[text, tw`text-[34px] text-center py-5`]}>{formatMoney(remaining)}</Text>
        <Text style={[text, tw`text-right`]}>{`${remainingDays} ${remainingDays > 1 ? 'days' : 'day'} to go`}</Text>
      </View>
      <Text style={tw`text-xs font-bold text-ink`}>Ideal budget for a day</Text>
      <Text style={tw`text-xs font-bold text-ink`}>{formatMoney(perDay)}</Text>
    </View>
  );
}
