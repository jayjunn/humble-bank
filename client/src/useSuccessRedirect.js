import { useState } from 'react';

// Shows the success check, then goes back to Home.
export default function useSuccessRedirect(navigation, delay = 1000) {
  const [success, setSuccess] = useState(false);
  const finish = () => {
    setSuccess(true);
    setTimeout(() => navigation.navigate('Home'), delay);
  };
  return [success, finish];
}
