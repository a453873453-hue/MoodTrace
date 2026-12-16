import React from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radius, spacing } from '../tokens';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

export interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: IconName;
  /** 左侧色点（如情绪色、药品色） */
  dotColor?: string;
  style?: StyleProp<ViewStyle>;
}

/** 小标签：可点击（筛选项 / 场景标签）或纯展示（状态标签） */
export function Chip({ label, selected = false, onPress, icon, dotColor, style }: ChipProps) {
  const content = (
    <>
      {dotColor ? <View style={[styles.dot, { backgroundColor: dotColor }]} /> : null}
      {icon ? <Icon name={icon} size={14} tone={selected ? 'accentDeep' : 'inkSecondary'} /> : null}
      <Text variant="caption" tone={selected ? 'accentDeep' : 'inkSecondary'}>
        {label}
      </Text>
    </>
  );

  if (!onPress) {
    return <View style={[styles.base, selected ? styles.selected : styles.idle, style]}>{content}</View>;
  }
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [styles.base, selected ? styles.selected : styles.idle, pressed && styles.pressed, style]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
  },
  idle: { backgroundColor: colors.surfaceMuted },
  selected: { backgroundColor: colors.accentSoft },
  pressed: { opacity: 0.8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
