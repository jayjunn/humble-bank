import React from 'react';
import { View } from 'react-native';
import AntIcon from 'react-native-vector-icons/AntDesign';
import tw from '../tw';

type Props = { name: string };

const Glyph = ({ name }: Props) => <AntIcon name={name} size={20} color={tw.color('ink')} />;

export const PlainIcon = ({ name }: Props) => (
  <View style={tw`justify-center items-center`}>
    <Glyph name={name} />
  </View>
);

export const IconButton = ({ name }: Props) => (
  <View style={tw`w-[50px] h-[50px] rounded-2xl border-[1.2px] border-edge justify-center items-center`}>
    <Glyph name={name} />
  </View>
);
