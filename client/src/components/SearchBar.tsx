import React from 'react';
import { TextInput, View } from 'react-native';
import { useAtom } from 'jotai';
import { Icon } from './Icon';
import { searchTermAtom } from '../lib/atoms';
import tw from '../lib/tw';

export default function SearchBar() {
  const [term, setTerm] = useAtom(searchTermAtom);
  return (
    <View style={tw`flex-row items-center w-[310px] h-[42px] bg-surface pl-5 border-[0.5px] border-line rounded-2xl`}>
      <Icon name="search" />
      <TextInput
        style={tw`flex-1 h-full ml-2.5 text-base text-ink`}
        placeholder="Search..."
        placeholderTextColor={tw.color('hint')}
        accessibilityLabel="Search transactions"
        value={term}
        onChangeText={setTerm}
      />
    </View>
  );
}
