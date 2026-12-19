import React from 'react';
import { Image, View } from 'react-native';
import tw from '../lib/tw';

export default function SuccessOverlay({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return (
    <View style={tw`absolute inset-0 z-10 bg-white justify-center items-center`}>
      <Image source={require('../../assets/Check.png')} style={tw`w-[140px] h-[140px]`} />
    </View>
  );
}
