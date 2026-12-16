import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radius, shadows } from '../tokens';
import { Icon, type IconName } from './Icon';

export type IconBadgeTone = 'soft' | 'inset' | 'inverse' | 'accent';

export interface IconBadgeProps {
  icon: IconName;
  /** soft 浅灰凸起圆；inset 凹入方块；inverse 渐变卡上的半透明圆；accent 强调浅底 */
  tone?: IconBadgeTone;
  size?: number;
  /** circle 圆形；square 圆角方块 */
  shape?: 'circle' | 'square';
}

/** 图标底：细线图标不直接裸露，统一放在软浮雕徽标里 */
export function IconBadge({ icon, tone = 'soft', size = 36, shape = 'circle' }: IconBadgeProps) {
  const iconColor =
    tone === 'inverse' ? colors.inkInverse : tone === 'accent' ? colors.accentDeep : tone === 'inset' ? colors.ink : colors.inkSecondary;
  return (
    <View
      style={[
        styles.base,
        TONE[tone],
        { width: size, height: size, borderRadius: shape === 'circle' ? size / 2 : Math.min(radius.sm, size * 0.36) },
      ]}
    >
      <Icon name={icon} size={Math.round(size * 0.48)} color={iconColor} />
    </View>
  );
}

const TONE = {
  soft: { backgroundColor: colors.surfaceMuted, ...shadows.raised },
  inset: { backgroundColor: colors.surfaceMuted, ...shadows.inset },
  inverse: { backgroundColor: colors.inverseMuted },
  accent: { backgroundColor: colors.accentSoft },
} as const;

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
});
