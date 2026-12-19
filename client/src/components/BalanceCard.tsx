import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeInUp, useAnimatedStyle, useSharedValue, withDelay, withTiming, Easing } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { GRADIENT } from './Button';
import useCountUp from '../hooks/useCountUp';

import { useMoney } from '../hooks/queries';
import tw, { glow } from '../lib/tw';

type Props = { remaining: number; spent: number; budget: number; remainingDays: number; perDay: number };

export default function BalanceCard({ remaining, spent, budget, remainingDays, perDay }: Props) {
  const money = useMoney();
  const shown = useCountUp(remaining);
  const used = budget > 0 ? Math.min(spent / budget, 1) : 0;
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.set(withDelay(200, withTiming(used, { duration: 900, easing: Easing.out(Easing.cubic) })));
  }, [used, progress]);

  const bar = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));
  const over = remaining < 0;

  return (
    <Animated.View entering={FadeInUp.springify().damping(16)} style={[tw`mx-5 rounded-2xl`, glow]}>
      <LinearGradient
        colors={GRADIENT}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          tw`rounded-2xl px-4 py-4 overflow-hidden`,
          { borderWidth: 1, borderColor: 'rgba(197, 164, 109, 0.30)' },
        ]}
      >
        {/* Subtle decorative rings */}
        <View
          style={[
            tw`absolute -right-10 -top-10 w-32 h-32 rounded-full`,
            { borderWidth: 1, borderColor: 'rgba(197, 164, 109, 0.18)', backgroundColor: 'rgba(197, 164, 109, 0.05)' },
          ]}
        />
        <View style={tw`absolute -left-10 -bottom-14 w-36 h-36 rounded-full bg-white/[0.03]`} />

        <View style={tw`flex-row items-center justify-between`}>
          <Text style={tw`text-[9px] font-semi text-accent-soft uppercase tracking-[1.4px]`}>Left this month</Text>
          <View style={tw`w-1.5 h-1.5 rounded-full bg-accent`} />
        </View>
        <Text
          style={tw`text-[26px] font-semi text-white mt-1 tracking-tight`}
          accessibilityLabel={`${money(remaining)} left this month`}
        >
          {money(shown)}
        </Text>

        <View style={tw`h-[3px] rounded-full bg-white/15 mt-3.5 overflow-hidden`}>
          <Animated.View style={[tw.style('h-full rounded-full', over ? 'bg-red-300' : 'bg-accent'), bar]} />
        </View>
        <View style={tw`flex-row justify-between mt-1.5`}>
          <Text style={tw`text-[10px] font-medium text-white/75`}>{`${money(spent)} spent`}</Text>
          <Text style={tw`text-[10px] font-medium text-white/75`}>{`of ${money(budget)}`}</Text>
        </View>

        <View style={[tw`flex-row mt-3 pt-2.5`, { borderTopWidth: 1, borderTopColor: 'rgba(197, 164, 109, 0.18)' }]}>
          <View style={tw`flex-1`}>
            <Text style={tw`text-[8.5px] font-semi text-accent-soft/85 uppercase tracking-[1.1px]`}>Per day</Text>
            <Text style={tw`text-[12px] font-semi text-white mt-0.5`}>{money(Math.max(perDay, 0))}</Text>
          </View>
          <View style={tw`flex-1 items-end`}>
            <Text style={tw`text-[8.5px] font-semi text-accent-soft/85 uppercase tracking-[1.1px]`}>Days left</Text>
            <Text style={tw`text-[12px] font-semi text-white mt-0.5`}>{remainingDays}</Text>
          </View>
        </View>
      </LinearGradient>
    </Animated.View>
  );
}
