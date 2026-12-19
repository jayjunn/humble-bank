import type { CategoryId } from './categories';

export interface Transaction {
  _id: string;
  amount: number; // positive = money in, negative = spending
  description: string;
  category: CategoryId;
  created: string;
}

export type TransactionInput = Pick<Transaction, 'amount' | 'description' | 'category' | 'created'>;

export interface Profile {
  email: string;
  budget: number | null;
}
