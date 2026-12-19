import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { formatMoney } from '../../lib/summary';
import tw from '../../lib/tw';

type Slice = { id: string; label: string; color: string; total: number };

const SIZE = 180;
const STROKE = 22;
const R = (SIZE - STROKE) / 2;
const C = 2 * Math.PI * R;
const GAP = 2; // surface gap between segments

export default function DonutChart({ data }: { data: Slice[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const total = data.reduce((s, d) => s + d.total, 0);
  const active = data.find((d) => d.id === selected);

  const lengths = data.map((d) => (d.total / total) * C);
  const arcs = data.map((d, i) => ({
    ...d,
    dash: Math.max(lengths[i] - (data.length > 1 ? GAP : 0), 1),
    offset: lengths.slice(0, i).reduce((a, b) => a + b, 0),
  }));

  const toggle = (id: string) => setSelected((s) => (s === id ? null : id));

  return (
    <View style={tw`items-center`}>
      <View accessibilityRole="image" accessibilityLabel={`Spending by category, total ${formatMoney(total)}`}>
        <Svg width={SIZE} height={SIZE}>
          <G rotation={-90} origin={`${SIZE / 2}, ${SIZE / 2}`}>
            {arcs.map((a) => (
              <Circle
                key={a.id}
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={R}
                fill="none"
                stroke={a.color}
                strokeWidth={selected && selected !== a.id ? STROKE - 8 : STROKE}
                strokeOpacity={selected && selected !== a.id ? 0.35 : 1}
                strokeDasharray={`${a.dash} ${C - a.dash}`}
                strokeDashoffset={-a.offset}
                onPress={() => toggle(a.id)}
              />
            ))}
          </G>
        </Svg>
        <View style={tw`absolute inset-0 items-center justify-center`} pointerEvents="none">
          <Text style={tw`text-xs font-bold text-faint`}>{active ? active.label : 'Spent'}</Text>
          <Text style={tw`text-xl font-bold text-ink`}>{formatMoney(active ? active.total : total)}</Text>
        </View>
      </View>

      {/* Legend doubles as the table view: label, amount and share for every slice. */}
      <View style={tw`w-[280px] mt-5`}>
        {data.map((d) => (
          <Pressable
            key={d.id}
            onPress={() => toggle(d.id)}
            accessibilityRole="button"
            style={tw.style('flex-row items-center py-1.5 px-2 rounded-lg', selected === d.id && 'bg-chip')}
          >
            <View style={[tw`w-2.5 h-2.5 rounded-full mr-2.5`, { backgroundColor: d.color }]} />
            <Text style={tw`flex-1 text-xs font-bold text-ink`}>{d.label}</Text>
            <Text style={tw`text-xs font-bold text-ink w-16 text-right`}>{formatMoney(d.total)}</Text>
            <Text style={tw`text-xs font-bold text-faint w-12 text-right`}>{`${Math.round((d.total / total) * 100)}%`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
