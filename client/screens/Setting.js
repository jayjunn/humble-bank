import React, { useState } from 'react';
import { StyleSheet, SafeAreaView, Text, View } from 'react-native';
import Button from '../src/components/Button';
import Header from '../src/components/Header';
import MoneyInput from '../src/components/MoneyInput';
import SuccessOverlay from '../src/components/SuccessOverlay';
import { colors, font, cardShadow } from '../src/styles';
import { updateBudget } from '../src/api';
import useSuccessRedirect from '../src/useSuccessRedirect';

export default function Setting({ route, navigation }) {
  const { budget } = route.params;
  const [amount, setAmount] = useState('');
  const [currentBudget, setCurrentBudget] = useState(budget.account_balance);
  const [success, finish] = useSuccessRedirect(navigation, 1200);

  const save = async () => {
    if (!amount) return alert('Please fill up inputs');
    await updateBudget(budget._id, Number(amount));
    setCurrentBudget(Number(amount));
    finish();
  };

  return (
    <SafeAreaView style={styles.container}>
      <SuccessOverlay visible={success} />
      <Header title="Setting" icon="home" onIconPress={() => navigation.navigate('Home')} />

      <View style={styles.card}>
        <Text style={[font.cardFont, { paddingBottom: 20 }]}>Your current budget goal</Text>
        <Text style={font.bigWhite}>{`£ ${currentBudget}`}</Text>
      </View>

      <MoneyInput label="Change it to" placeholder="£" value={amount} onChangeText={setAmount} keyboardType="numeric" />
      <Button label="Save your change" onPress={() => save().catch(console.warn)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  card: {
    ...cardShadow,
    shadowRadius: 1.41,
    justifyContent: 'center',
    alignItems: 'center',
    borderTopStartRadius: 70,
    borderTopEndRadius: 4,
    borderBottomStartRadius: 4,
    borderBottomEndRadius: 4,
    backgroundColor: colors.primary,
    padding: 50,
    marginBottom: 100,
    marginTop: 30,
  },
});
