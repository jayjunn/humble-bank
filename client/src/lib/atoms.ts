import { atom, getDefaultStore } from 'jotai';

// undefined = not loaded from storage yet, null = signed out.
export const tokenAtom = atom<string | null | undefined>(undefined);
export const searchTermAtom = atom('');

// One transient message at a time, shown by <Toast /> in the root layout.
export type ToastMessage = { id: number; text: string; icon?: 'mail' | 'check' | 'warning' };
export const toastAtom = atom<ToastMessage | null>(null);

export const store = getDefaultStore();
