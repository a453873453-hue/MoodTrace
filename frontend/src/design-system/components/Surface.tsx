import React from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, gradients, radius, shadows, spacing, type RadiusToken, type SpacingToken } from '../tokens';

export type SurfaceVariant = 'plain' | 'muted' | 'sunken' | 'accent' | 'accentSoft';

export interface SurfaceProps {
  children: React.ReactNode;
  /** plain 白色卡片；muted 灰色卡片；sunken 下沉；accent 薰衣草渐变；accentSoft 浅渐变 */
  variant?: SurfaceVariant;
  padding?: SpacingToken | 'none';
  rounded?: RadiusToken;
  /** 去掉投影（用于列表内的分组容器） */
  flat?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

const BACKGROUND: Record<SurfaceVariant, ViewStyle> = {
  plain: { backgroundColor: colors.surface },
  muted: { backgroundColor: colors.surfaceMuted },
  sunken: { backgroundColor: colors.surfaceSunken },
  accent: { backgroundColor: colors.accent, backgroundImage: gradients.accent },
  accentSoft: { backgroundColor: colors.accentSoft, backgroundImage: gradients.accentSoft },
};

const SHADOW: Record<SurfaceVariant, ViewStyle> = {
  plain: shadows.card,
  muted: shadows.card,
  sunken: shadows.none,
  accent: shadows.glow,
  accentSoft: shadows.card,
};

/** 渐变卡的内发光：左上提亮、右下压暗，让卡片有"软枕"一样的体积感 */
function GlowOverlay({ rounded }: { rounded: RadiusToken }) {
  return (
    <>
      <View style={[StyleSheet.absoluteFill, styles.overlay, { borderRadius: radius[rounded], backgroundImage: gradients.accentHighlight }]} />
      <View style={[StyleSheet.absoluteFill, styles.overlay, { borderRadius: radius[rounded], backgroundImage: gradients.accentShade }]} />
    </>
  );
}

/** 卡片 / 分组容器。所有内容块都放在 Surface 里，不直接用裸 View */
export function Surface({
  children,
  variant = 'plain',
  padding = 'lg',
  rounded = 'lg',
  flat = false,
  onPress,
  style,
  accessibilityLabel,
}: SurfaceProps) {
  const base: ViewStyle = {
    ...BACKGROUND[variant],
    borderRadius: radius[rounded],
    padding: padding === 'none' ? 0 : spacing[padding],
    ...(flat ? shadows.none : SHADOW[variant]),
  };
  const content = (
    <>
      {variant === 'accent' ? <GlowOverlay rounded={rounded} /> : null}
      {children}
    </>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={({ pressed }) => [base, pressed && styles.pressed, style]}
      >
        {content}
      </Pressable>
    );
  }
  return <View style={[base, style]}>{content}</View>;
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.9, transform: [{ scale: 0.99 }] },
  overlay: { pointerEvents: 'none' },
});
