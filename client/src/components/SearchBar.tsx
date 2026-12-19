import React from 'react';
import { TextInput, View } from 'react-native';
import { useAtom } from 'jotai';
import { Icon } from './Icon';
import { searchTermAtom } from '../lib/atoms';
import tw, { shadow } from '../lib/tw';

export default function SearchBar() {
  const [term, setTerm] = useAtom(searchTermAtom);
  return (
    <View style={[tw`flex-row items-center h-10 mx-5 px-3.5 bg-surface border border-line rounded-xl`, shadow]}>
      <Icon name="search" color={tw.color('muted')} size={14} />
      <TextInput
        style={tw`flex-1 h-full ml-2.5 text-[12px] font-medium text-ink`}
        placeholder="Search transactions"
        placeholderTextColor={tw.color('muted')}
        accessibilityLabel="Search transactions"
        value={term}
        onChangeText={setTerm}
      />
    </View>
  );
}
