import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, Icon, spacing, Text } from '@/design-system';

export interface EntryRowProps {
  /** 情绪色；为空时显示灰色圆点 */
  color: string | null;
  primary: string;
  secondary?: string;
  onPress: () => void;
  /** 行底分隔线；列表最后一行传 false */
  divider?: boolean;
}

/** 记录摘要行：色点 + 主文案 + 副文案，点击进入详情 */
export function EntryRow({ color, primary, secondary, onPress, divider = true }: EntryRowProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, divider && styles.divider, pressed && styles.pressed]}
    >
      <View style={[styles.dot, { backgroundColor: color ?? colors.surfaceSunken }]} />
      <View style={styles.texts}>
        <Text variant="body" numberOfLines={1}>
          {primary}
        </Text>
        {secondary ? (
          <Text variant="caption" tone="inkSecondary" numberOfLines={1}>
            {secondary}
          </Text>
        ) : null}
      </View>
      <Icon name="chevronRight" size={18} tone="inkTertiary" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    minHeight: 56,
  },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.divider },
  dot: { width: 12, height: 12, borderRadius: 6 },
  texts: { flex: 1, gap: 2 },
  pressed: { opacity: 0.7 },
});
