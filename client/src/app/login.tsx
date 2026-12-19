import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown, LinearTransition } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import Button, { GRADIENT } from '../components/Button';
import Field from '../components/Field';
import { Icon } from '../components/Icon';
import { useAuth } from '../hooks/useAuth';
import { errorMessage } from '../lib/api';
import tw, { glow } from '../lib/tw';

export default function Login() {
  const { signIn } = useAuth();
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <SafeAreaView style={tw`flex-1`}>
      {/* Soft brand glow behind the logo */}
      <View style={tw`absolute -top-40 -left-20 w-[420px] h-[420px] rounded-full bg-primary-soft`} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={tw`flex-1 justify-center px-5`}>
        <Animated.View entering={FadeInDown.springify().damping(14)} style={tw`items-center mb-10`}>
          <View style={[glow, tw`rounded-3xl`]}>
            <LinearGradient colors={GRADIENT} style={tw`w-16 h-16 rounded-3xl items-center justify-center`}>
              <Icon name="wallet" color="white" size={28} />
            </LinearGradient>
          </View>
          <Text style={tw`text-3xl font-black text-ink mt-5`}>Humble Bank</Text>
          <Text style={tw`text-sm font-medium text-muted mt-1.5`}>Know where your money goes.</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).springify().damping(16)} layout={LinearTransition}>
          <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" placeholder="you@example.com" />
          <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry autoComplete={isSignup ? 'new-password' : 'password'} placeholder={isSignup ? 'At least 6 characters' : '••••••'} />

          {signIn.isError && (
            <Animated.Text entering={FadeIn} style={tw`text-xs font-semi text-danger text-center mb-4`}>
              {errorMessage(signIn.error)}
            </Animated.Text>
          )}

          <View style={tw`mt-2`}>
            <Button
              label={isSignup ? 'Create account' : 'Log in'}
              disabled={signIn.isPending}
              onPress={() => signIn.mutate({ email, password, isSignup })}
            />
          </View>

          {!isSignup && (
            <View style={tw`mt-3`}>
              <Button
                label="Try the demo account"
                variant="ghost"
                disabled={signIn.isPending}
                onPress={() => signIn.mutate({ email: 'demo@humblebank.app', password: 'demo1234', isSignup: false })}
              />
            </View>
          )}

          <Pressable onPress={() => { setIsSignup(!isSignup); signIn.reset(); }} style={tw`mt-6 p-2 self-center`}>
            <Text style={tw`text-sm font-medium text-muted`}>
              {isSignup ? 'Already have an account? ' : 'New here? '}
              <Text style={tw`font-heavy text-primary`}>{isSignup ? 'Log in' : 'Create an account'}</Text>
            </Text>
          </Pressable>
        </Animated.View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
