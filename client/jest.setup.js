/* global jest */
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);
jest.mock('@react-native-community/netinfo', () => require('@react-native-community/netinfo/jest/netinfo-mock.js'));
jest.mock('expo-router', () => ({ router: { back: jest.fn(), push: jest.fn(), replace: jest.fn() } }));
jest.mock('@react-native-community/datetimepicker', () => ({ __esModule: true, default: () => null, DateTimePickerAndroid: { open: jest.fn() } }));
jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));
jest.mock('expo-haptics', () => ({ selectionAsync: jest.fn(), notificationAsync: jest.fn(), impactAsync: jest.fn(), NotificationFeedbackType: {}, ImpactFeedbackStyle: {} }));
// Reanimated 4's own mock fails to initialise under jest-expo, so stub just what the app uses.
jest.mock('react-native-reanimated', () => {
  const RN = require('react-native');
  // Layout animations are chained (FadeInDown.delay(60).springify()...): any call returns the chain.
  const chain = new Proxy(function () {}, { get: () => chain, apply: () => chain });
  const Animated = {
    View: RN.View,
    Text: RN.Text,
    FlatList: RN.FlatList,
    ScrollView: RN.ScrollView,
    createAnimatedComponent: (component) => component,
  };
  return {
    __esModule: true,
    default: Animated,
    ...Animated,
    useSharedValue: (value) => ({ value, get: () => value, set: () => {} }),
    useAnimatedStyle: () => ({}),
    useAnimatedProps: () => ({}),
    withSpring: (v) => v,
    withTiming: (v) => v,
    withDelay: (_, v) => v,
    Easing: { out: () => () => 0, cubic: () => 0 },
    FadeIn: chain, FadeInDown: chain, FadeInUp: chain, FadeOutLeft: chain,
    ZoomIn: chain, SlideInDown: chain, SlideOutDown: chain, LinearTransition: chain,
  };
});
