import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, spacing, type ColorToken } from '../tokens';
import { Text } from './Text';

export interface StepChartProps {
  /** 每个点的值；null 表示当天无数据（断开，不补值） */
  values: readonly (number | null)[];
  /** 纵轴上限；默认取数据最大值 */
  max?: number;
  /** 纵轴下限；默认 1 */
  min?: number;
  height?: number;
  color?: string;
  strokeWidth?: number;
  labels?: { start?: string; middle?: string; end?: string };
  /** 刻度文字颜色（深色/渐变表面上用 inkInverseSoft） */
  labelTone?: ColorToken;
}

/** 阶梯折线图：用于情绪等 1-5 级数据的近 7 天走势 */
export function StepChart({
  values,
  max,
  min = 1,
  height = 48,
  color = colors.accentDeep,
  strokeWidth = 2,
  labels,
  labelTone = 'inkTertiary',
}: StepChartProps) {
  const [width, setWidth] = useState(0);
  const top = Math.max(max ?? 0, ...values.map((v) => v ?? 0), min + 1);
  const pad = strokeWidth;
  const plotH = height - pad * 2;
  const xOf = (i: number) => (values.length > 1 ? (i / (values.length - 1)) * width : width / 2);
  const yOf = (v: number) => pad + plotH - ((v - min) / (top - min)) * plotH;

  const step = values.length > 1 ? width / (values.length - 1) : width;
  let d = '';
  let prev: number | null = null;
  values.forEach((v, i) => {
    if (v == null) {
      prev = null;
      return;
    }
    const x = xOf(i);
    const y = yOf(v);
    if (prev == null) {
      // 后面没有数据时画一小段横线，保证孤立的数据点也可见
      if (values[i + 1] == null) d += `M ${x - step * 0.35} ${y} L ${x + step * 0.35} ${y}`;
      else d += `M ${x} ${y}`;
    } else {
      d += ` L ${x} ${yOf(prev)} L ${x} ${y}`;
    }
    prev = v;
  });

  return (
    <View style={styles.container}>
      <View style={{ height }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {width > 0 && d ? (
          <Svg width={width} height={height}>
            <Path d={d} stroke={color} strokeWidth={strokeWidth} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        ) : null}
      </View>
      {labels ? (
        <View style={styles.labels}>
          <Text variant="caption" tone={labelTone}>
            {labels.start ?? ''}
          </Text>
          <Text variant="caption" tone={labelTone}>
            {labels.middle ?? ''}
          </Text>
          <Text variant="caption" tone={labelTone}>
            {labels.end ?? ''}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.xs },
  labels: { flexDirection: 'row', justifyContent: 'space-between' },
});
