import React from 'react';
import { View } from 'react-native';
import tw from '../tw';

export default function DivideLine({ width = 'w-[290px]' }: { width?: string }) {
  return <View style={tw.style('border-[0.5px] opacity-50 m-2.5 -mt-0.5', width)} />;
}
