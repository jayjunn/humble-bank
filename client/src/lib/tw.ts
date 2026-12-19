import { create } from 'twrnc';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const tw = create(require('../../tailwind.config.js'));

// Subtle, refined shadow used on elevated surfaces.
export const shadow = {
  shadowColor: '#2B1945',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.05,
  shadowRadius: 12,
  elevation: 2,
};

export const glow = {
  shadowColor: '#2B1945',
  shadowOffset: { width: 0, height: 10 },
  shadowOpacity: 0.2,
  shadowRadius: 20,
  elevation: 6,
};

export default tw;
