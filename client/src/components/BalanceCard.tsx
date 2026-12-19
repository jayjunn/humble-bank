import React from 'react';
import { Text, View } from 'react-native';
import moment from 'moment';
import tw, { cardShadow } from '../tw';

export default function BalanceCard({ balance }: { balance: number }) {
  const now = moment();
  // Count today as well, so the last day of the month is "1 day to go", not 0.
  const remainingDays = now.daysInMonth() - now.date() + 1;
  const budgetADay = Math.round(balance / remainingDays);
  const cardText = tw`text-xs font-bold text-white`;

  return (
    <View style={tw`items-center`}>
      <View style={[tw`justify-center bg-primary w-[250px] h-[150px] rounded-[10px] mb-[30px] p-[30px]`, cardShadow, { shadowRadius: 20 }]}>
        <Text style={cardText}>Balance</Text>
        <Text style={[cardText, tw`text-[34px] text-center py-5`]}>{`£ ${balance}`}</Text>
        <Text style={[cardText, tw`text-right`]}>
          {`${remainingDays} ${remainingDays > 1 ? 'days' : 'day'} to go`}
        </Text>
      </View>

      <Text style={tw`text-xs font-bold text-ink`}>Ideal budget for a day</Text>
      <Text style={tw`text-xs font-bold text-ink`}>{`£ ${budgetADay}`}</Text>
    </View>
  );
}
