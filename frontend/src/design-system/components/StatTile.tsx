import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '../tokens';
import { IconBadge } from './IconBadge';
import { Text } from './Text';
import type { IconName } from './Icon';

export interface StatTileProps {
  /** 小号大写标签（MOOD / ENERGY / 睡眠） */
  label: string;
  /** 主数值 */
  value: string;
  /** 副说明（如"比昨天更好"） */
  caption?: string;
  /** 右上角图标 */
  icon?: IconName;
  /** 数值下方一条进度（0-1） */
  progress?: number;
  progressColor?: string;
}

/** 指标块：标签 + 数值 + 说明，可选进度条 */
export function StatTile({ label, value, caption, icon, progress, progressColor }: StatTileProps) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="label" tone="inkSecondary">
          {label}
        </Text>
        {icon ? <IconBadge icon={icon} tone="soft" size={32} /> : null}
      </View>
      <Text variant="metric">{value}</Text>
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
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  track: { height: 4, borderRadius: radius.pill, backgroundColor: colors.surfaceSunken, overflow: 'hidden', marginVertical: spacing.xxs },
  fill: { height: 4, borderRadius: radius.pill },
});
