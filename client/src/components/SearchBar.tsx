import React from 'react';
import { View, TextInput } from 'react-native';
import { useAtom } from 'jotai';
import { PlainIcon } from './Icon';
import { searchTermAtom } from '../atoms';
import tw from '../tw';

export default function SearchBar() {
  const [term, setTerm] = useAtom(searchTermAtom);
  return (
    <View style={tw`flex-row w-[310px] h-[42px] bg-surface pl-5 border-[0.5px] border-line rounded-2xl`}>
      <PlainIcon name="search1" />
      <TextInput
        style={tw`flex-1 ml-2.5 text-base text-faint`}
        placeholder="Search..."
        placeholderTextColor={tw.color('hint')}
        value={term}
        onChangeText={setTerm}
      />
    </View>
  );
}
