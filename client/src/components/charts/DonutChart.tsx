import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { Easing, SharedValue, useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, G } from 'react-native-svg';
import useCountUp from '../../hooks/useCountUp';

import { useMoney } from '../../hooks/queries';
import tw from '../../lib/tw';

type Slice = { id: string; label: string; color: string; total: number };

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const SIZE = 160;
const STROKE = 14;
const R = (SIZE - STROKE) / 2;
const C = 2 * Math.PI * R;
const GAP = 3; // surface gap between segments

type ArcProps = { color: string; dash: number; offset: number; dimmed: boolean; progress: SharedValue<number>; onPress: () => void };

// Each arc sweeps in from 12 o'clock as `progress` goes 0 → 1.
function Arc({ color, dash, offset, dimmed, progress, onPress }: ArcProps) {
  const props = useAnimatedProps(() => {
    const d = dash * progress.value;
    return { strokeDasharray: [d, C - d], strokeDashoffset: -offset * progress.value };
  });
  return (
    <AnimatedCircle
      cx={SIZE / 2}
      cy={SIZE / 2}
      r={R}
      fill="none"
      stroke={color}
      strokeLinecap="butt"
      strokeWidth={dimmed ? STROKE - 10 : STROKE}
      strokeOpacity={dimmed ? 0.3 : 1}
      animatedProps={props}
      onPress={onPress}
    />
  );
}

export default function DonutChart({ data }: { data: Slice[] }) {
  const money = useMoney();
  const [selected, setSelected] = useState<string | null>(null);
  const progress = useSharedValue(0);
  const total = data.reduce((s, d) => s + d.total, 0);
  const active = data.find((d) => d.id === selected);
  const centre = useCountUp(active ? active.total : total, 450);

  useEffect(() => {
    progress.set(withTiming(1, { duration: 1000, easing: Easing.out(Easing.cubic) }));
  }, [progress]);

  const lengths = data.map((d) => (d.total / total) * C);
  const toggle = (id: string) => setSelected((s) => (s === id ? null : id));

  return (
    <View style={tw`items-center`}>
      <View accessibilityRole="image" accessibilityLabel={`Spending by category, total ${money(total)}`}>
        <Svg width={SIZE} height={SIZE}>
          <G rotation={-90} origin={`${SIZE / 2}, ${SIZE / 2}`}>
            <Circle cx={SIZE / 2} cy={SIZE / 2} r={R} fill="none" stroke={tw.color('chip')} strokeWidth={STROKE} />
            {data.map((d, i) => (
              <Arc
                key={d.id}
                color={d.color}
                dash={Math.max(lengths[i] - (data.length > 1 ? GAP : 0), 1)}
                offset={lengths.slice(0, i).reduce((a, b) => a + b, 0)}
                dimmed={!!selected && selected !== d.id}
                progress={progress}
                onPress={() => toggle(d.id)}
              />
            ))}
          </G>
        </Svg>
        <View style={tw`absolute inset-0 items-center justify-center`} pointerEvents="none">
          <Text style={tw`text-[9px] font-semi text-muted uppercase tracking-[1.2px]`}>{active ? active.label : 'Spent'}</Text>
          <Text style={tw`text-[17px] font-semi text-ink mt-0.5`}>{money(centre)}</Text>
        </View>
      </View>

      {/* Legend doubles as the table view: label, amount and share for every slice. */}
      <View style={tw`self-stretch mt-4`}>
        {data.map((d) => (
          <Pressable
            key={d.id}
            onPress={() => toggle(d.id)}
            accessibilityRole="button"
            accessibilityLabel={`${d.label} ${money(d.total)}`}
            style={tw.style('flex-row items-center py-2 px-2.5 rounded-lg', selected === d.id && 'bg-chip')}
          >
            <View style={[tw`w-2 h-2 rounded-[2px] mr-2.5`, { backgroundColor: d.color }]} />
            <Text style={tw`flex-1 text-[11px] font-medium text-ink`}>{d.label}</Text>
            <Text style={tw`text-[11px] font-semi text-ink`}>{money(d.total)}</Text>
            <Text style={tw`text-[10px] font-medium text-muted w-10 text-right`}>{`${Math.round((d.total / total) * 100)}%`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
