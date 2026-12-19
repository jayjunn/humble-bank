import axios from 'axios';
import { NewTransaction, Transaction } from './types';

const api = axios.create({ baseURL: 'http://localhost:3001/transaction' });

export const getTransactions = () => api.get<Transaction[]>('/').then((r) => r.data);
export const createTransaction = (data: NewTransaction) => api.post<Transaction>('/', data).then((r) => r.data);
export const deleteTransaction = (id: string) => api.delete(`/${id}`);
export const updateBudget = ({ id, amount }: { id: string; amount: number }) =>
  api.put(`/${id}`, { account_balance: amount });
