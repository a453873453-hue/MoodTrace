import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, layout, radius, spacing } from '../tokens';
import { IconButton, type IconButtonProps } from './IconButton';
import { Text } from './Text';

export interface TopBarProps {
  /** 居中标题；省略则为纯导航栏 */
  title?: string;
  /** 左侧：默认返回按钮 */
  back?: () => void;
  leftIcon?: IconButtonProps;
  /** 右侧自定义内容（头像、图标按钮等） */
  right?: React.ReactNode;
}

/** 悬浮顶部栏：灰底圆角容器 + 左侧白色凸起按钮 + 居中标题 + 右侧内容 */
export function TopBar({ title, back, leftIcon, right }: TopBarProps) {
  const left = leftIcon ?? (back ? { icon: 'chevronLeft' as const, onPress: back, accessibilityLabel: '返回' } : null);
  return (
    <View style={styles.bar}>
      <View style={styles.side}>{left ? <IconButton {...left} tone="raised" size={56} /> : null}</View>
      <View style={styles.center}>
        {title ? (
          <Text variant="body" tone="inkSecondary" align="center" numberOfLines={1}>
            {title}
          </Text>
        ) : null}
      </View>
      <View style={[styles.side, styles.right]}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: layout.topBarHeight,
    padding: spacing.xs,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceMuted,
  },
  side: { width: 56, justifyContent: 'center' },
  right: { alignItems: 'flex-end' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xs },
});
