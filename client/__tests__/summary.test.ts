import dayjs from 'dayjs';
import { monthSummary, monthlySpending, spendingByCategory } from '../src/lib/summary';
import type { Transaction } from '../src/lib/types';

const now = dayjs('2026-12-20T12:00:00');
const tx = (amount: number, category: Transaction['category'], created: string): Transaction => ({
  _id: `${amount}-${created}`,
  amount,
  category,
  description: category,
  created,
});

const data = [
  tx(-30, 'food', '2026-12-02'),
  tx(-20, 'food', '2026-12-10'),
  tx(-10, 'cafe', '2026-12-11'),
  tx(100, 'income', '2026-12-01'),
  tx(-500, 'bills', '2026-11-15'), // last month: ignored by this month's summary
];

describe('monthSummary', () => {
  it('adds money in and subtracts spending for the current month only', () => {
    const s = monthSummary(data, 900, now);
    expect(s.remaining).toBe(940); // 900 + 100 - 60
    expect(s.spent).toBe(60);
    expect(s.remainingDays).toBe(12); // 20th..31st, today included
    expect(s.perDay).toBe(78);
  });

  it('never divides by zero on the last day of the month', () => {
    expect(monthSummary([], 100, dayjs('2026-12-31')).remainingDays).toBe(1);
  });
});

it('groups this month by category, largest first, without income', () => {
  expect(spendingByCategory(data, now).map((c) => [c.id, c.total])).toEqual([
    ['food', 50],
    ['cafe', 10],
  ]);
});

it('totals spending for the last six months, oldest first', () => {
  const months = monthlySpending(data, 6, now);
  expect(months.map((m) => m.label)).toEqual(['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']);
  expect(months.slice(-2).map((m) => m.total)).toEqual([500, 60]);
});
