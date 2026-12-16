import React from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radius, spacing } from '../tokens';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

export interface ListRowProps {
  title: string;
  subtitle?: string;
  /** 右侧静态值（如"后端数据库"） */
  value?: string;
  icon?: IconName;
  /** 点击后显示右箭头 */
  chevron?: boolean;
  onPress?: () => void;
  /** 危险操作（删除等） */
  danger?: boolean;
  /** 自定义右侧内容（Switch 等） */
  right?: React.ReactNode;
  /** 行底分隔线；列表最后一行传 false */
  divider?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** 设置 / 详情类页面的标准行 */
export function ListRow({
  title,
  subtitle,
  value,
  icon,
  chevron = false,
  onPress,
  danger = false,
  right,
  divider = true,
  style,
}: ListRowProps) {
  const body = (
    <>
      {icon ? (
        <View style={styles.iconWrap}>
          <Icon name={icon} size={18} tone={danger ? 'danger' : 'inkSecondary'} />
        </View>
      ) : null}
      <View style={styles.texts}>
        <Text variant="body" tone={danger ? 'danger' : 'ink'}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="caption" tone="inkSecondary">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {value ? (
        <Text variant="body" tone="inkSecondary">
          {value}
        </Text>
      ) : null}
      {right}
      {chevron ? <Icon name="chevron-right" size={18} tone="inkTertiary" /> : null}
    </>
  );

  const rowStyle = [styles.row, divider && styles.divider, style];
  if (!onPress) return <View style={rowStyle}>{body}</View>;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [...rowStyle, pressed && styles.pressed]}
    >
      {body}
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
    minHeight: 52,
  },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.divider },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: radius.xs,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { flex: 1, gap: 2 },
  pressed: { opacity: 0.7 },
});
