import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

interface Props {
  /** 1-5 各等级文案（下标 0 不使用） */
  labels: readonly (string | null)[];
  value: number | null;
  onChange: (value: number | null) => void;
  /** 可选：各等级对应圆点颜色（如情绪五色） */
  dotColors?: (string | null)[];
}

/** 通用 1-5 级选择器；再次点击已选项可清空（PRD：各项均允许为空） */
export function LevelSelector({ labels, value, onChange, dotColors }: Props) {
  return (
    <View style={styles.row}>
      {[1, 2, 3, 4, 5].map((level) => {
        const selected = value === level;
        const dotColor = dotColors?.[level] ?? colors.primary;
        return (
          <Pressable
            key={level}
            style={[styles.item, selected && [styles.itemSelected, { borderColor: dotColor }]]}
            onPress={() => onChange(selected ? null : level)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={labels[level] ?? String(level)}
          >
            <View style={[styles.dot, { backgroundColor: dotColor }]} />
            <Text style={[styles.label, selected && styles.labelSelected]} numberOfLines={2}>
              {labels[level]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  item: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 2,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    gap: 6,
  },
  itemSelected: { backgroundColor: colors.primarySoft, borderWidth: 1.5 },
  dot: { width: 12, height: 12, borderRadius: 6 },
  label: { fontSize: 12, color: colors.subtext, textAlign: 'center' },
  labelSelected: { color: colors.text, fontWeight: '600' },
});
