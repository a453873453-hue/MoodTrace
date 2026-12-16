import React from 'react';
import { StyleSheet, View } from 'react-native';
import { spacing } from '../tokens';
import { IconBadge } from './IconBadge';
import { Text } from './Text';
import type { IconName } from './Icon';

export interface EmptyStateProps {
  icon: IconName;
  title: string;
  description?: string;
  /** 可选操作（按钮或文字链） */
  action?: React.ReactNode;
}

/** 空状态：没有数据时的统一占位 */
export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <IconBadge icon={icon} tone="soft" size={60} />
      <Text variant="heading" align="center" style={styles.title}>
        {title}
      </Text>
      {description ? (
        <Text variant="body" tone="inkSecondary" align="center">
          {description}
        </Text>
      ) : null}
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: spacing.xs, paddingVertical: spacing.xl },
  title: { fontWeight: '400', marginTop: spacing.sm },
});
