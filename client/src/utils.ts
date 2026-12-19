import moment from 'moment';
import { Transaction } from './types';

export const formatDate = (date?: string | Date) => moment(date).format('D.M.YYYY');

export interface Summary {
  budget: Transaction | null;
  transactions: Transaction[];
  balance: number;
}

// Splits the raw list into the budget record and the real transactions (newest first).
export const summarize = (data: Transaction[]): Summary => {
  const budget = data.find((t) => t.account_balance != null) ?? null;
  const transactions = data
    .filter((t) => t !== budget && t.amount)
    .sort((a, b) => +new Date(b.created ?? 0) - +new Date(a.created ?? 0));
  const sum = transactions.reduce((total, t) => total + t.amount, 0);
  return { budget, transactions, balance: (budget?.account_balance ?? 0) + sum };
};
