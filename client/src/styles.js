import { StyleSheet } from 'react-native';

export const colors = {
  primary: '#8438FF',
  text: '#60708F',
  muted: '#A1A1A1',
  shadow: '#9F8EBC',
};

export const font = StyleSheet.create({
  primary: { fontSize: 12, color: colors.text, fontWeight: '700' },
  lighterPrimary: { fontSize: 13, color: colors.text, fontWeight: '700' },
  date: { fontSize: 12, color: '#BBBFC9', fontWeight: '700' },
  searchBarPlaceholder: { fontSize: 16, color: '#BBBFC9', fontWeight: 'normal' },
  cardFont: { fontSize: 12, color: '#FFFFFF', fontWeight: '700' },
  bigWhite: { fontSize: 24, color: '#FFFFFF', fontWeight: '700' },
  midWhite: { fontSize: 14, color: '#FFFFFF', fontWeight: '600' },
});

export const cardShadow = {
  shadowColor: colors.shadow,
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.7,
  elevation: 2,
};
