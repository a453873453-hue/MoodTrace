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
  /** muted 凹入灰底；raised 白色凸起（顶部栏、卡片内）；accent 强调底；inverse 渐变卡片上的半透明底 */
  tone?: IconButtonTone;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

const TONE_STYLE: Record<IconButtonTone, ViewStyle> = {
  muted: { backgroundColor: colors.surfaceMuted, ...shadows.inset },
  raised: { backgroundColor: colors.surface, ...shadows.raised },
  accent: { backgroundColor: colors.accentSoft },
  inverse: { backgroundColor: colors.inverseMuted },
};
const ICON_COLOR: Record<IconButtonTone, string> = {
  muted: colors.ink,
  raised: colors.ink,
  accent: colors.accentDeep,
  inverse: colors.inkInverse,
};

/** 圆角方块图标按钮 */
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
        { width: size, height: size, borderRadius: Math.min(radius.md, Math.round(size * 0.36)) },
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <Icon name={icon} size={Math.round(size * 0.42)} color={ICON_COLOR[tone]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.4 },
});
