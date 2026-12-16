import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, spacing } from '../tokens';
import { Icon } from './Icon';
import { Text } from './Text';

export interface SectionHeaderProps {
  title: string;
  /** 副标题 / 计数说明 */
  hint?: string;
  /** 右侧动作（如"查看全部"） */
  actionLabel?: string;
  onActionPress?: () => void;
}

/** 区块标题：页面内每个内容块的标题行 */
export function SectionHeader({ title, hint, actionLabel, onActionPress }: SectionHeaderProps) {
  return (
    <View style={styles.row}>
      <View style={styles.titles}>
        <Text variant="heading">{title}</Text>
        {hint ? (
          <Text variant="caption" tone="inkSecondary">
            {hint}
          </Text>
        ) : null}
      </View>
      {actionLabel && onActionPress ? (
        <Pressable onPress={onActionPress} accessibilityRole="button" hitSlop={8} style={styles.action}>
          <Text variant="caption" tone="inkSecondary">
            {actionLabel}
          </Text>
          <Icon name="chevron-right" size={14} color={colors.inkTertiary} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: spacing.sm },
  titles: { flex: 1, gap: 2 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingBottom: 2 },
});
