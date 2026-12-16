import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, shadows, spacing } from '../tokens';
import { Text } from './Text';

export interface LevelSelectorProps {
  /** 1-5 各等级文案（下标 0 不使用） */
  labels: readonly (string | null)[];
  value: number | null;
  onChange: (value: number | null) => void;
  /** 各等级对应圆点颜色（如情绪五色）；省略时用强调色 */
  dotColors?: readonly (string | null)[];
}

/** 通用 1-5 级选择器；再次点击已选项可清空（各项均允许留空） */
export function LevelSelector({ labels, value, onChange, dotColors }: LevelSelectorProps) {
  return (
    <View style={styles.row}>
      {[1, 2, 3, 4, 5].map((level) => {
        const selected = value === level;
        const dotColor = dotColors?.[level] ?? colors.accent;
        return (
          <Pressable
            key={level}
            onPress={() => onChange(selected ? null : level)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={labels[level] ?? String(level)}
            style={({ pressed }) => [
              styles.item,
              selected && [styles.itemSelected, { borderColor: dotColor }],
              pressed && styles.pressed,
            ]}
          >
            <View style={[styles.dot, { backgroundColor: dotColor }]} />
            <Text variant="caption" tone={selected ? 'ink' : 'inkSecondary'} align="center" numberOfLines={2} style={[styles.label, selected && styles.labelSelected]}>
              {labels[level]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 6 },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: 0,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  itemSelected: { backgroundColor: colors.surface, ...shadows.card },
  pressed: { opacity: 0.8 },
  dot: { width: 12, height: 12, borderRadius: 6 },
  label: { fontSize: 12, lineHeight: 16 },
  labelSelected: { fontWeight: '600' },
});
