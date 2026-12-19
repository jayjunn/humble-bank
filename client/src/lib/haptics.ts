import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

const native = Platform.OS !== 'web';

export const haptics = {
  tap: () => native && Haptics.selectionAsync(),
  success: () => native && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  warn: () => native && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium),
};
