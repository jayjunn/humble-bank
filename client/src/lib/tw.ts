import { create } from 'twrnc';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const tw = create(require('../../tailwind.config.js'));

// Soft, wide shadow used on every card.
export const shadow = {
  shadowColor: '#3A1C7A',
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.08,
  shadowRadius: 24,
  elevation: 3,
};

export const glow = {
  shadowColor: '#7B2FF7',
  shadowOffset: { width: 0, height: 14 },
  shadowOpacity: 0.35,
  shadowRadius: 28,
  elevation: 8,
};

export default tw;
