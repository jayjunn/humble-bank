import { useState } from 'react';
import useAppNavigation from './useAppNavigation';

// Shows the success check, then goes back to Home.
export default function useSuccessRedirect(delay = 1000) {
  const navigation = useAppNavigation();
  const [success, setSuccess] = useState(false);
  const finish = () => {
    setSuccess(true);
    setTimeout(() => navigation.navigate('Home'), delay);
  };
  return [success, finish] as const;
}
