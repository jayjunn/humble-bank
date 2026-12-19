import { atom, getDefaultStore } from 'jotai';

// undefined = not loaded from storage yet, null = signed out.
export const tokenAtom = atom<string | null | undefined>(undefined);
export const searchTermAtom = atom('');

export const store = getDefaultStore();
