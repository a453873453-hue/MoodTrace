import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, spacing, type ColorToken } from '../tokens';
import { Text } from './Text';

export interface BarChartProps {
  /** 每根柱子的值（空值表示当天无数据，不画柱） */
  values: readonly (number | null)[];
  height?: number;
  color?: string;
  /** 强调某一根（如"现在"） */
  highlightIndex?: number;
  /** 底部两端与中间的刻度文字 */
  labels?: { start?: string; middle?: string; end?: string };
  /** 刻度文字颜色 */
  labelTone?: ColorToken;
}

/** 迷你柱状图：纯 View 实现，用于概览卡片 */
export function BarChart({ values, height = 48, color = colors.ink, highlightIndex, labels, labelTone = 'inkTertiary' }: BarChartProps) {
  const max = Math.max(1, ...values.map((v) => v ?? 0));
  return (
    <View style={styles.container}>
      <View style={[styles.plot, { height }]}>
        {values.map((v, i) => {
          const ratio = v == null ? 0 : Math.max(v / max, 0.06);
          return (
            <View
              key={i}
              style={[
                styles.bar,
                {
                  height: Math.max(ratio * height, v == null ? 0 : 2),
                  backgroundColor: i === highlightIndex ? colors.accentDeep : color,
                  opacity: v == null ? 0 : i === highlightIndex ? 1 : 0.35,
                },
              ]}
            />
          );
        })}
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
  plot: { flexDirection: 'row', alignItems: 'flex-end', gap: 3, borderBottomWidth: 1, borderBottomColor: colors.divider },
  bar: { flex: 1, borderRadius: 1.5, minWidth: 2 },
  labels: { flexDirection: 'row', justifyContent: 'space-between' },
});
