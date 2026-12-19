export interface Transaction {
  _id: string;
  amount: number;
  account_balance?: number;
  description?: string;
  category?: string;
  created?: string;
  spending?: boolean;
  addMoney?: boolean;
}

export type NewTransaction = Omit<Transaction, '_id' | 'created'> & { created?: Date };

export type RootStackParamList = {
  StartPage: undefined;
  Home: undefined;
  AddMoney: undefined;
  AddSpend: undefined;
  TransDetails: undefined;
  Setting: undefined;
};
