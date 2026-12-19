import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import Animated, { Easing, useAnimatedProps, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import Svg, { Line, Path, Rect, Text as SvgText } from 'react-native-svg';

import { useMoney } from '../../hooks/queries';
import tw from '../../lib/tw';

type Bar = { key: string; label: string; total: number };

const AnimatedPath = Animated.createAnimatedComponent(Path);

const WIDTH = 320;
const HEIGHT = 190;
const TOP = 24;
const BOTTOM = 26;
const BASE = HEIGHT - BOTTOM;
const FONT = 'Inter_600SemiBold';

// Rounded top corners, square at the baseline.
const barPath = (x: number, y: number, w: number) => {
  'worklet';
  const r = Math.max(0, Math.min(6, BASE - y, w / 2));
  return `M${x},${BASE} V${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${BASE} Z`;
};

type BarProps = { x: number; y: number; w: number; index: number; active: boolean };

// Grows up from the baseline, staggered by index.
function GrowingBar({ x, y, w, index, active }: BarProps) {
  const grow = useSharedValue(0);
  useEffect(() => {
    grow.set(withDelay(index * 70, withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) })));
  }, [grow, index]);
  const props = useAnimatedProps(() => ({ d: barPath(x, BASE - (BASE - y) * grow.value, w) }));
  return <AnimatedPath animatedProps={props} fill={tw.color('primary')} fillOpacity={active ? 1 : 0.28} />;
}

export default function MonthlyBarChart({ data, budget }: { data: Bar[]; budget: number | null }) {
  const money = useMoney();
  const [selected, setSelected] = useState(data.length - 1);
  const max = Math.max(...data.map((d) => d.total), budget ?? 0, 1);
  const y = (v: number) => BASE - (v / max) * (BASE - TOP);
  const slot = WIDTH / data.length;
  const barW = Math.min(30, slot - 16);
  const current = data[selected];
  const overBudget = !!budget && current.total > budget;

  return (
    <View style={tw`items-center`}>
      <View style={tw`self-stretch flex-row items-end justify-between mb-3 px-1`}>
        <View>
          <Text style={tw`text-[10px] font-medium text-muted`}>{current.label}</Text>
          <Text style={tw`text-[18px] font-semi text-ink`}>{money(current.total)}</Text>
        </View>
        {budget ? (
          <View
            style={[
              tw.style('px-2.5 py-1 rounded-full', overBudget ? 'bg-red-100' : 'bg-primary-soft'),
              !overBudget && { borderWidth: 1, borderColor: 'rgba(197, 164, 109, 0.35)' },
            ]}
          >
            <Text style={tw.style('text-[10px] font-semi', overBudget ? 'text-danger' : 'text-primary')}>
              {overBudget ? `${money(current.total - budget)} over` : `${Math.round((current.total / budget) * 100)}% of budget`}
            </Text>
          </View>
        ) : null}
      </View>

      <Svg width={WIDTH} height={HEIGHT} accessibilityRole="image" accessibilityLabel="Spending over the last six months">
        <Line x1={0} x2={WIDTH} y1={BASE} y2={BASE} stroke={tw.color('line')} strokeWidth={1} />
        {budget ? (
          <>
            <Line x1={0} x2={WIDTH} y1={y(budget)} y2={y(budget)} stroke={tw.color('muted')} strokeWidth={1} strokeDasharray="4 4" />
            <SvgText x={WIDTH} y={y(budget) - 6} fontSize={10} fontFamily={FONT} fill={tw.color('muted')} textAnchor="end">
              Budget
            </SvgText>
          </>
        ) : null}
        {data.map((d, i) => (
          <React.Fragment key={d.key}>
            {d.total > 0 && <GrowingBar x={i * slot + (slot - barW) / 2} y={y(d.total)} w={barW} index={i} active={i === selected} />}
            <SvgText
              x={i * slot + slot / 2}
              y={HEIGHT - 6}
              fontSize={11}
              fontFamily={FONT}
              fill={tw.color(i === selected ? 'ink' : 'muted')}
              textAnchor="middle"
            >
              {d.label}
            </SvgText>
            {/* Full-height hit target, larger than the bar. */}
            <Rect x={i * slot} y={0} width={slot} height={HEIGHT} fill="transparent" onPress={() => setSelected(i)} />
          </React.Fragment>
        ))}
      </Svg>
    </View>
  );
}
