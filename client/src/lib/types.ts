import type { CategoryId } from './categories';

export type Currency = 'KRW' | 'GBP' | 'USD' | 'EUR' | 'JPY';
export const CURRENCIES: Currency[] = ['KRW', 'GBP', 'USD', 'EUR', 'JPY'];

export interface Transaction {
  _id: string;
  amount: number; // positive = money in, negative = spending
  description: string;
  category: CategoryId;
  created: string;
  source?: 'manual' | 'gmail' | 'capture';
}

export type TransactionInput = Pick<Transaction, 'amount' | 'description' | 'category' | 'created'>;

export interface Profile {
  email: string;
  budget: number | null;
  currency: Currency;
  gmail: { connected: boolean; email?: string; lastSyncAt?: string | null };
  capture?: { enabled: boolean };
}

export interface SyncResult {
  scanned: number;
  added: number;
  skippedCurrency: number;
}
