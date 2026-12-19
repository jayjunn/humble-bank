import { store, toastAtom, ToastMessage } from './atoms';

let timer: ReturnType<typeof setTimeout> | undefined;

export const showToast = (text: string, icon: ToastMessage['icon'] = 'check') => {
  clearTimeout(timer);
  store.set(toastAtom, { id: Date.now(), text, icon });
  timer = setTimeout(() => store.set(toastAtom, null), 3200);
};
