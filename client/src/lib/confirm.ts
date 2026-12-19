import { Alert, Platform } from 'react-native';

// Alert.alert has no buttons on web, so fall back to window.confirm there.
export const confirm = (title: string, message: string, onConfirm: () => void) => {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: onConfirm },
  ]);
};

export const notify = (message: string) => (Platform.OS === 'web' ? window.alert(message) : Alert.alert(message));
