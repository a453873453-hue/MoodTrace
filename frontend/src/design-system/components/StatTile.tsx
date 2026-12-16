import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '../tokens';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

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
        {icon ? (
          <View style={styles.iconWrap}>
            <Icon name={icon} size={16} tone="inkSecondary" />
          </View>
        ) : null}
      </View>
      <Text variant="metric">{value}</Text>
      {caption ? (
        <Text variant="caption" tone="inkSecondary">
          {caption}
        </Text>
      ) : null}
      {progress != null ? (
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${Math.min(Math.max(progress, 0), 1) * 100}%`, backgroundColor: progressColor ?? colors.accent }]} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.xs },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconWrap: {
    width: 28,
    height: 28,
    borderRadius: radius.xs,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  track: { height: 6, borderRadius: 3, backgroundColor: colors.surfaceSunken, overflow: 'hidden', marginTop: spacing.xxs },
  fill: { height: 6, borderRadius: 3 },
});
