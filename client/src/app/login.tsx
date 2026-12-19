import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../components/Button';
import Field from '../components/Field';
import { useAuth } from '../hooks/useAuth';
import { errorMessage } from '../lib/api';
import tw from '../lib/tw';

export default function Login() {
  const { signIn } = useAuth();
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <SafeAreaView style={tw`flex-1 items-center justify-center`}>
      <Text style={tw`text-2xl font-bold text-primary mb-2`}>Humble Bank</Text>
      <Text style={tw`text-xs font-bold text-faint mb-12`}>Know where your money goes.</Text>

      <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
      <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry autoComplete={isSignup ? 'new-password' : 'password'} />

      {signIn.isError && <Text style={tw`text-xs font-bold text-red-500 mb-4`}>{errorMessage(signIn.error)}</Text>}

      <View style={tw`h-[56px] mt-6`}>
        <Button
          label={isSignup ? 'Create account' : 'Log in'}
          disabled={signIn.isPending}
          onPress={() => signIn.mutate({ email, password, isSignup })}
        />
      </View>

      {!isSignup && (
        <Pressable
          onPress={() => signIn.mutate({ email: 'demo@humblebank.app', password: 'demo1234', isSignup: false })}
          accessibilityRole="button"
          style={tw`mt-6 p-2`}
        >
          <Text style={tw`text-xs font-bold text-primary`}>Just looking? Try the demo account</Text>
        </Pressable>
      )}

      <Pressable onPress={() => { setIsSignup(!isSignup); signIn.reset(); }} style={tw`mt-2 p-2`}>
        <Text style={tw`text-xs font-bold text-ink`}>
          {isSignup ? 'Already have an account? Log in' : 'New here? Create an account'}
        </Text>
      </Pressable>
    </SafeAreaView>
  );
}
