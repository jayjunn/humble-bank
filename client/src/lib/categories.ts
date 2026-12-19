// Fixed order = fixed colour. Muted editorial palette for a mature, cohesive look.
export const CATEGORIES = [
  { id: 'food', label: 'Food', icon: 'shopping-cart', color: '#3D5A6C' },
  { id: 'cafe', label: 'Cafe', icon: 'coffee', color: '#9A7342' },
  { id: 'transport', label: 'Transport', icon: 'car', color: '#466963' },
  { id: 'shopping', label: 'Shopping', icon: 'shopping', color: '#C5A46D' },
  { id: 'bills', label: 'Bills', icon: 'file-text', color: '#2B1945' },
  { id: 'fun', label: 'Fun', icon: 'smile', color: '#8C5258' },
  { id: 'other', label: 'Other', icon: 'tag', color: '#7C664A' },
  { id: 'income', label: 'Income', icon: 'wallet', color: '#3D6355' },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]['id'];

export const SPEND_CATEGORIES = CATEGORIES.filter((c) => c.id !== 'income');

export const getCategory = (id: string) => CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[6];
