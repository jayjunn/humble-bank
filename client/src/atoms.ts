import { atom } from 'jotai';

// Client-only UI state. Server data lives in React Query.
export const searchTermAtom = atom('');
