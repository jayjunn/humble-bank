import moment from 'moment';

export const formatDate = (date) => moment(date).format('D.M.YYYY');

export const sortByDateDesc = (items) =>
  [...items].sort((a, b) => new Date(b.created) - new Date(a.created));

// Splits the raw list into the budget record and the actual transactions.
export const splitBudget = (data) => {
  const budget = data.find((t) => t.account_balance != null) || null;
  const transactions = sortByDateDesc(data.filter((t) => t !== budget && t.amount));
  const sum = transactions.reduce((total, t) => total + t.amount, 0);
  return { budget, transactions, balance: (budget ? budget.account_balance : 0) + sum };
};
