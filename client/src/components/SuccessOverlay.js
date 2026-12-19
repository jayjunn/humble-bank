import React from 'react';
import { StyleSheet, View, Image } from 'react-native';

export default function SuccessOverlay({ visible }) {
  if (!visible) return null;
  return (
    <View style={styles.overlay}>
      <Image source={require('../../assets/Check.png')} style={styles.image} />
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: { width: 140, height: 140 },
});
