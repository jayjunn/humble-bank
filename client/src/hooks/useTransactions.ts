import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as api from '../api';
import { summarize } from '../utils';

const KEY = ['transactions'];

export const useTransactions = () => useQuery({ queryKey: KEY, queryFn: api.getTransactions, select: summarize });

const useInvalidatingMutation = <T,>(mutationFn: (arg: T) => Promise<unknown>) => {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn, onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }) });
};

export const useCreateTransaction = () => useInvalidatingMutation(api.createTransaction);
export const useDeleteTransaction = () => useInvalidatingMutation(api.deleteTransaction);
export const useUpdateBudget = () => useInvalidatingMutation(api.updateBudget);
