import React from 'react';
import { View, Image } from 'react-native';
import check from '../../assets/Check.png';
import tw from '../tw';

export default function SuccessOverlay({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return (
    <View style={tw`absolute inset-0 z-10 bg-white justify-center items-center`}>
      <Image source={check} style={tw`w-[140px] h-[140px]`} />
    </View>
  );
}
