import { create } from 'twrnc';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const tw = create(require('../../tailwind.config.js'));

export const cardShadow = {
  shadowColor: '#9F8EBC',
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.7,
  shadowRadius: 20,
  elevation: 2,
};

export default tw;
