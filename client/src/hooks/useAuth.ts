import { useMutation } from '@tanstack/react-query';
import { useSetAtom } from 'jotai';
import { router } from 'expo-router';
import { api } from '../lib/api';
import { tokenAtom } from '../lib/atoms';
import { queryClient } from '../lib/queryClient';
import { tokenStorage } from '../lib/tokenStorage';

// Start from a clean stack so screens of the previous session can't be reached with "back".
const resetTo = (href: '/' | '/login') => {
  if (router.canDismiss()) router.dismissAll();
  router.replace(href);
};

export function useAuth() {
  const setToken = useSetAtom(tokenAtom);

  const signIn = useMutation({
    mutationFn: ({ email, password, isSignup }: { email: string; password: string; isSignup: boolean }) =>
      isSignup ? api.signup(email, password) : api.login(email, password),
    onSuccess: async ({ token }) => {
      await tokenStorage.set(token);
      queryClient.clear();
      setToken(token);
      resetTo('/');
    },
  });

  const signOut = async () => {
    await tokenStorage.clear();
    queryClient.clear();
    setToken(null);
    resetTo('/login');
  };

  return { signIn, signOut };
}
