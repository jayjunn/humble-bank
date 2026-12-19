import dayjs from 'dayjs';
import type { Transaction } from './types';
import { SPEND_CATEGORIES } from './categories';

export const formatDate = (date: string | Date) => dayjs(date).format('D.M.YYYY');
const formatters = new Map<string, Intl.NumberFormat>();
const formatter = (currency: string) => {
  if (!formatters.has(currency)) {
    formatters.set(currency, new Intl.NumberFormat(currency === 'KRW' ? 'ko-KR' : 'en-GB', { style: 'currency', currency }));
  }
  return formatters.get(currency)!;
};

export const formatMoney = (n: number, currency = 'GBP') => formatter(currency).format(n);

export const currencySymbol = (currency: string) =>
  formatter(currency).formatToParts(0).find((p) => p.type === 'currency')?.value ?? currency;

const inMonth = (t: Transaction, month: dayjs.Dayjs) => dayjs(t.created).isSame(month, 'month');

// This month's picture: budget + money in - spending.
export const monthSummary = (transactions: Transaction[], budget: number, now = dayjs()) => {
  const month = transactions.filter((t) => inMonth(t, now));
  const net = month.reduce((sum, t) => sum + t.amount, 0);
  const spent = -month.filter((t) => t.amount < 0).reduce((sum, t) => sum + t.amount, 0);
  const remainingDays = now.daysInMonth() - now.date() + 1; // today counts
  const remaining = budget + net;
  return { remaining, spent, budget, remainingDays, perDay: Math.round(remaining / remainingDays) };
};

// Spending per category for one month, largest first, empty categories dropped.
export const spendingByCategory = (transactions: Transaction[], month = dayjs()) =>
  SPEND_CATEGORIES.map((c) => ({
    ...c,
    total: -transactions
      .filter((t) => t.amount < 0 && t.category === c.id && inMonth(t, month))
      .reduce((sum, t) => sum + t.amount, 0),
  }))
    .filter((c) => c.total > 0)
    .sort((a, b) => b.total - a.total);

// Total spending for each of the last `count` months, oldest first.
export const monthlySpending = (transactions: Transaction[], count = 6, now = dayjs()) =>
  Array.from({ length: count }, (_, i) => {
    const month = now.subtract(count - 1 - i, 'month');
    const total = -transactions
      .filter((t) => t.amount < 0 && inMonth(t, month))
      .reduce((sum, t) => sum + t.amount, 0);
    return { key: month.format('YYYY-MM'), label: month.format('MMM'), total };
  });
