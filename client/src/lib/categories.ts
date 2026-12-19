// Fixed order = fixed colour. Colours are the validated dataviz categorical slots.
export const CATEGORIES = [
  { id: 'food', label: 'Food', icon: 'shopping-cart', color: '#257de0' },
  { id: 'cafe', label: 'Cafe', icon: 'coffee', color: '#f47230' },
  { id: 'transport', label: 'Transport', icon: 'car', color: '#00b894' },
  { id: 'shopping', label: 'Shopping', icon: 'shopping', color: '#f2a600' },
  { id: 'bills', label: 'Bills', icon: 'file-text', color: '#ee7fac' },
  { id: 'fun', label: 'Fun', icon: 'smile', color: '#008a17' },
  { id: 'other', label: 'Other', icon: 'tag', color: '#6a4ce2' },
  { id: 'income', label: 'Income', icon: 'wallet', color: '#8438FF' },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]['id'];

export const SPEND_CATEGORIES = CATEGORIES.filter((c) => c.id !== 'income');

export const getCategory = (id: string) => CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[6];
