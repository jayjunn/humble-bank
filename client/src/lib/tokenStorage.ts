import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const KEY = 'humble-bank-token';

// SecureStore on device, localStorage on web.
export const tokenStorage = {
  get: async () => (Platform.OS === 'web' ? localStorage.getItem(KEY) : SecureStore.getItemAsync(KEY)),
  set: async (token: string) =>
    Platform.OS === 'web' ? localStorage.setItem(KEY, token) : SecureStore.setItemAsync(KEY, token),
  clear: async () => (Platform.OS === 'web' ? localStorage.removeItem(KEY) : SecureStore.deleteItemAsync(KEY)),
};
