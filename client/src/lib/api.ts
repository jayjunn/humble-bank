import axios, { isAxiosError } from 'axios';
import { store, tokenAtom } from './atoms';
import { tokenStorage } from './tokenStorage';
import type {
  ButlerResponse,
  Currency,
  ParsedTransaction,
  PersonaResponse,
  Profile,
  ShouldBuyResponse,
  SyncResult,
  Transaction,
  TransactionInput,
  WrappedResponse,
} from './types';

export const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://humble-bank-api.onrender.com';

// eslint-disable-next-line import/no-named-as-default-member
export const http = axios.create({ baseURL: API_URL });

http.interceptors.request.use((config) => {
  const token = store.get(tokenAtom);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

http.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401 && store.get(tokenAtom)) {
    tokenStorage.clear();
    store.set(tokenAtom, null);
  }
  return Promise.reject(error);
});

export const errorMessage = (error: unknown) =>
  (isAxiosError(error) && error.response?.data?.error) || 'Something went wrong';

const data = <T,>(p: Promise<{ data: T }>) => p.then((r) => r.data);

export const api = {
  signup: (email: string, password: string) => data<{ token: string }>(http.post('/auth/signup', { email, password })),
  login: (email: string, password: string) => data<{ token: string }>(http.post('/auth/login', { email, password })),
  me: () => data<Profile>(http.get('/me')),
  setBudget: (budget: number) => data<Profile>(http.put('/me/budget', { budget })),
  setCurrency: (currency: Currency) => data<Profile>(http.put('/me/currency', { currency })),
  suggestCategory: (description: string) => data<{ category: string }>(http.post('/ai/category', { description })),
  aiButler: () => data<ButlerResponse>(http.post('/ai/butler')),
  aiParse: (text: string) => data<ParsedTransaction>(http.post('/ai/parse', { text })),
  aiShouldBuy: (item: string, price: number) => data<ShouldBuyResponse>(http.post('/ai/should-buy', { item, price })),
  aiPersona: () => data<PersonaResponse>(http.post('/ai/persona')),
  aiWrapped: () => data<WrappedResponse>(http.post('/ai/wrapped')),
  gmailConnectUrl: (redirect: string) => data<{ url: string }>(http.get('/gmail/connect', { params: { redirect } })),
  gmailSync: () => data<SyncResult & { transactions: Transaction[] }>(http.post('/gmail/sync')),
  createCaptureKey: () => data<{ key: string }>(http.post('/me/capture-key')),
  getCaptureKey: () => data<{ key: string }>(http.get('/me/capture-key')),
  gmailDisconnect: () => http.delete('/gmail').then(() => undefined),
  transactions: () => data<Transaction[]>(http.get('/transactions')),
  createTransaction: (input: TransactionInput) => data<Transaction>(http.post('/transactions', input)),
  updateTransaction: ({ id, ...input }: Partial<TransactionInput> & { id: string }) =>
    data<Transaction>(http.put(`/transactions/${id}`, input)),
  deleteTransaction: (id: string) => http.delete(`/transactions/${id}`).then(() => undefined),
};
