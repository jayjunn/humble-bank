import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeInUp, useAnimatedStyle, useSharedValue, withDelay, withTiming, Easing } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { GRADIENT } from './Button';
import useCountUp from '../hooks/useCountUp';
import { formatMoney } from '../lib/summary';
import tw, { glow } from '../lib/tw';

type Props = { remaining: number; spent: number; budget: number; remainingDays: number; perDay: number };

export default function BalanceCard({ remaining, spent, budget, remainingDays, perDay }: Props) {
  const shown = useCountUp(remaining);
  const used = budget > 0 ? Math.min(spent / budget, 1) : 0;
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.set(withDelay(200, withTiming(used, { duration: 900, easing: Easing.out(Easing.cubic) })));
  }, [used, progress]);

  const bar = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));
  const over = remaining < 0;

  return (
    <Animated.View entering={FadeInUp.springify().damping(16)} style={[tw`mx-5 rounded-3xl`, glow]}>
      <LinearGradient colors={GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={tw`rounded-3xl p-6 overflow-hidden`}>
        {/* Decorative rings */}
        <View style={tw`absolute -right-12 -top-12 w-44 h-44 rounded-full border-[18px] border-white/10`} />
        <View style={tw`absolute -right-4 top-20 w-24 h-24 rounded-full bg-white/5`} />

        <Text style={tw`text-xs font-semi text-white/70 uppercase tracking-wider`}>Left this month</Text>
        <Text style={tw`text-[40px] font-black text-white mt-1`} accessibilityLabel={`${formatMoney(remaining)} left this month`}>
          {formatMoney(shown)}
        </Text>

        <View style={tw`h-2 rounded-full bg-white/20 mt-5 overflow-hidden`}>
          <Animated.View style={[tw.style('h-full rounded-full', over ? 'bg-red-300' : 'bg-white'), bar]} />
        </View>
        <View style={tw`flex-row justify-between mt-2`}>
          <Text style={tw`text-xs font-semi text-white/80`}>{`${formatMoney(spent)} spent`}</Text>
          <Text style={tw`text-xs font-semi text-white/80`}>{`of ${formatMoney(budget)}`}</Text>
        </View>

        <View style={tw`flex-row mt-5 pt-4 border-t border-white/15`}>
          <View style={tw`flex-1`}>
            <Text style={tw`text-[11px] font-semi text-white/60 uppercase`}>Per day</Text>
            <Text style={tw`text-base font-heavy text-white mt-0.5`}>{formatMoney(Math.max(perDay, 0))}</Text>
          </View>
          <View style={tw`flex-1 items-end`}>
            <Text style={tw`text-[11px] font-semi text-white/60 uppercase`}>Days left</Text>
            <Text style={tw`text-base font-heavy text-white mt-0.5`}>{remainingDays}</Text>
          </View>
        </View>
      </LinearGradient>
    </Animated.View>
  );
}
