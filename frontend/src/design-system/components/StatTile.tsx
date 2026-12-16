import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '../tokens';
import { IconBadge } from './IconBadge';
import { Text } from './Text';
import type { IconName } from './Icon';

export interface StatTileProps {
  /** 小号大写标签（MOOD / ENERGY / 睡眠） */
  label: string;
  /** 主数值 */
  value: string;
  /** 数值字号；文字较长时用 heading */
  valueVariant?: 'metric' | 'heading';
  /** 副说明（如"比昨天更好"） */
  caption?: string;
  /** 右上角图标 */
  icon?: IconName;
  /** 右上角自定义图形（月相等），优先于 icon */
  glyph?: React.ReactNode;
  onGlyphPress?: () => void;
  /** 数值下方一条进度（0-1） */
  progress?: number;
  progressColor?: string;
  /** inline：标签与图标同一行（两列时用）；stacked：图标在上（窄列时用） */
  layout?: 'inline' | 'stacked';
}

/** 指标块：图标 + 标签 + 数值，可选进度条。图标行高度固定，保证同一行的各列对齐 */
export function StatTile({
  label,
  value,
  valueVariant = 'metric',
  caption,
  icon,
  glyph,
  onGlyphPress,
  progress,
  progressColor,
  layout = 'inline',
}: StatTileProps) {
  const badge = glyph ? (
    <Pressable onPress={onGlyphPress} hitSlop={8} accessibilityRole="button" accessibilityLabel={label}>
      {glyph}
    </Pressable>
  ) : icon ? (
    <IconBadge icon={icon} tone="soft" size={32} />
  ) : null;

  return (
    <View style={styles.container}>
      {layout === 'stacked' ? (
        <>
          <View style={styles.iconRow}>{badge}</View>
          <Text variant="label" tone="inkSecondary">
            {label}
          </Text>
        </>
      ) : (
        <View style={styles.header}>
          <Text variant="label" tone="inkSecondary">
            {label}
          </Text>
          {badge}
        </View>
      )}
      <Text variant={valueVariant}>{value}</Text>
      {progress != null ? (
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${Math.min(Math.max(progress, 0), 1) * 100}%`, backgroundColor: progressColor ?? colors.accentDeep }]} />
        </View>
      ) : null}
      {caption ? (
        <Text variant="caption" tone="inkSecondary">
          {caption}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.xs },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 32 },
  iconRow: { height: 32, justifyContent: 'center' },
  track: { height: 4, borderRadius: radius.pill, backgroundColor: colors.surfaceSunken, overflow: 'hidden', marginVertical: spacing.xxs },
  fill: { height: 4, borderRadius: radius.pill },
});
