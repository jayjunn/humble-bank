import React, { useState } from 'react';
import { Platform, Text, View } from 'react-native';
import Svg, { Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { formatMoney } from '../../lib/summary';
import tw from '../../lib/tw';

type Bar = { key: string; label: string; total: number };

const WIDTH = 320;
const HEIGHT = 180;
const TOP = 24;
const BOTTOM = 24;
const RADIUS = 4;
const FONT = Platform.select({ web: 'system-ui, -apple-system, sans-serif', default: undefined });

// Rounded top corners, square at the baseline.
const barPath = (x: number, y: number, w: number, base: number) => {
  const r = Math.min(RADIUS, base - y, w / 2);
  return `M${x},${base} V${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${base} Z`;
};

export default function MonthlyBarChart({ data, budget }: { data: Bar[]; budget: number | null }) {
  const [selected, setSelected] = useState(data.length - 1);
  const base = HEIGHT - BOTTOM;
  const max = Math.max(...data.map((d) => d.total), budget ?? 0, 1);
  const y = (v: number) => base - (v / max) * (base - TOP);
  const slot = WIDTH / data.length;
  const barW = Math.min(28, slot - 12);
  const current = data[selected];

  return (
    <View style={tw`items-center`}>
      <Text style={tw`text-xs font-bold text-ink mb-2`}>
        {`${current.label}: ${formatMoney(current.total)}`}
        {budget ? <Text style={tw`text-faint`}>{` of ${formatMoney(budget)}`}</Text> : null}
      </Text>
      <Svg width={WIDTH} height={HEIGHT} accessibilityRole="image" accessibilityLabel="Spending over the last six months">
        <Line x1={0} x2={WIDTH} y1={base} y2={base} stroke={tw.color('line')} strokeWidth={1} />
        {budget ? (
          <>
            <Line x1={0} x2={WIDTH} y1={y(budget)} y2={y(budget)} stroke={tw.color('muted')} strokeWidth={1} strokeDasharray="4 4" />
            <SvgText x={WIDTH} y={y(budget) - 6} fontSize={10} fontWeight="700" fontFamily={FONT} fill={tw.color('muted')} textAnchor="end">
              Budget
            </SvgText>
          </>
        ) : null}
        {data.map((d, i) => {
          const x = i * slot + (slot - barW) / 2;
          const active = i === selected;
          return (
            <React.Fragment key={d.key}>
              {d.total > 0 && (
                <Path d={barPath(x, y(d.total), barW, base)} fill={tw.color('primary')} fillOpacity={active ? 1 : 0.45} />
              )}
              <SvgText
                x={i * slot + slot / 2}
                y={HEIGHT - 6}
                fontSize={11}
                fontWeight="700" fontFamily={FONT}
                fill={tw.color(active ? 'ink' : 'faint')}
                textAnchor="middle"
              >
                {d.label}
              </SvgText>
              {/* Full-height hit target, larger than the bar. */}
              <Rect x={i * slot} y={0} width={slot} height={HEIGHT} fill="transparent" onPress={() => setSelected(i)} />
            </React.Fragment>
          );
        })}
      </Svg>
    </View>
  );
}
