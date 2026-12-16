import React from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, gradients, layout, radius, shadows, spacing, type RadiusToken, type SpacingToken } from '../tokens';

export type SurfaceVariant = 'plain' | 'muted' | 'sunken' | 'accent' | 'accentSoft';

export interface SurfaceProps {
  children: React.ReactNode;
  /** plain 白色卡片；muted/sunken 灰色；accent 薰衣草渐变；accentSoft 浅渐变 */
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
    ...(flat ? shadows.none : shadows.card),
  };

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={({ pressed }) => [base, pressed && styles.pressed, style]}
      >
        {children}
      </Pressable>
    );
  }
  return <View style={[base, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
});

/** 卡片默认内边距的简写，供页面排版时引用 */
export const CARD_PADDING = layout.cardPadding;
