import React from 'react';
import { Alert } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import TransactionForm from '../src/components/TransactionForm';

const renderForm = async (props: Partial<React.ComponentProps<typeof TransactionForm>> = {}) => {
  const onSubmit = jest.fn();
  await render(
    <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }}>
      <TransactionForm title="Add Spending" isSpending onSubmit={onSubmit} {...props} />
    </SafeAreaProvider>
  );
  return onSubmit;
};

it('saves spending as a negative amount with the picked category', async () => {
  const onSubmit = await renderForm();
  await fireEvent.changeText(screen.getByLabelText('How much did you spend?'), '12.5');
  await fireEvent.changeText(screen.getByLabelText('Description'), '  Bubble tea ');
  await fireEvent.press(screen.getByRole('radio', { name: 'Cafe' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Save' }));

  expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ amount: -12.5, description: 'Bubble tea', category: 'cafe' }));
});

it('saves money in as income and hides the category picker', async () => {
  const onSubmit = await renderForm({ title: 'Add Money', isSpending: false });
  expect(screen.queryByRole('radio', { name: 'Cafe' })).toBeNull();
  await fireEvent.changeText(screen.getByLabelText('How much do you want to put in?'), '100');
  await fireEvent.changeText(screen.getByLabelText('Description'), 'Refund');
  await fireEvent.press(screen.getByRole('button', { name: 'Save' }));

  expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ amount: 100, category: 'income' }));
});

it('refuses to save without an amount', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const onSubmit = await renderForm();
  await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
  expect(onSubmit).not.toHaveBeenCalled();
  expect(alert).toHaveBeenCalled();
});
