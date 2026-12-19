import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import moment from 'moment';
import { colors, font, cardShadow } from '../styles';

export default function BalanceCard({ balance }) {
  const now = moment();
  // Count today as well, so the last day of the month is "1 day to go", not 0.
  const remainingDays = now.daysInMonth() - now.date() + 1;
  const budgetADay = Math.round(balance / remainingDays);

  return (
    <View style={{ alignItems: 'center' }}>
      <View style={styles.card}>
        <Text style={font.cardFont}>Balance</Text>
        <Text style={[font.cardFont, styles.balance]}>{`£ ${balance}`}</Text>
        <Text style={[font.cardFont, styles.days]}>
          {`${remainingDays} ${remainingDays > 1 ? 'days' : 'day'} to go`}
        </Text>
      </View>

      <Text style={font.primary}>Ideal budget for a day</Text>
      <Text style={font.primary}>{`£ ${budgetADay}`}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    ...cardShadow,
    shadowRadius: 20,
    justifyContent: 'center',
    backgroundColor: colors.primary,
    width: 250,
    height: 150,
    borderRadius: 10,
    marginBottom: 30,
    padding: 30,
  },
  balance: { fontSize: 34, textAlign: 'center', paddingVertical: 20 },
  days: { textAlign: 'right' },
});
