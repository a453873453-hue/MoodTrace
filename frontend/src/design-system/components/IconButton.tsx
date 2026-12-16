import React from 'react';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radius, shadows } from '../tokens';
import { Icon, type IconName } from './Icon';

export type IconButtonTone = 'muted' | 'raised' | 'accent' | 'inverse';

export interface IconButtonProps {
  icon: IconName;
  onPress: () => void;
  accessibilityLabel: string;
  size?: number;
  /** muted 灰底；raised 白底带投影（顶部栏）；accent 强调底；inverse 渐变卡片上的半透明底 */
  tone?: IconButtonTone;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

const TONE_STYLE: Record<IconButtonTone, ViewStyle> = {
  muted: { backgroundColor: colors.surfaceMuted },
  raised: { backgroundColor: colors.surface, ...shadows.card },
  accent: { backgroundColor: colors.accentSoft },
  inverse: { backgroundColor: 'rgba(255,255,255,0.22)' },
};
const ICON_COLOR: Record<IconButtonTone, string> = {
  muted: colors.ink,
  raised: colors.ink,
  accent: colors.accentDeep,
  inverse: colors.inkInverse,
};

/** 圆形 / 圆角方形图标按钮 */
export function IconButton({
  icon,
  onPress,
  accessibilityLabel,
  size = 44,
  tone = 'muted',
  disabled = false,
  style,
}: IconButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      hitSlop={6}
      style={({ pressed }) => [
        styles.base,
        TONE_STYLE[tone],
        { width: size, height: size, borderRadius: Math.min(radius.sm, size / 2) },
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <Icon name={icon} size={Math.round(size * 0.45)} color={ICON_COLOR[tone]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.4 },
});
