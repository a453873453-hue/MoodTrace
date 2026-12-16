import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors } from '../tokens';

export interface MoonPhaseProps {
  /** 1-5 级：月牙 → 满月 */
  level: number;
  size?: number;
  color?: string;
}

/** 月相：1 细月牙 … 5 满月（睡眠质量等"程度"型指标） */
export function MoonPhase({ level, size = 24, color = colors.ink }: MoonPhaseProps) {
  const l = Math.min(5, Math.max(1, Math.round(level)));
  const cx = 12;
  const cy = 12;
  const r = 8.2;
  const rx = Math.abs(1 - (2 * l) / 5) * r;
  const lit =
    l === 5
      ? `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx} ${cy + r} A ${r} ${r} 0 1 1 ${cx} ${cy - r} Z`
      : `M ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx} ${cy + r} A ${rx} ${r} 0 0 ${l < 3 ? 0 : 1} ${cx} ${cy - r} Z`;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={cx} cy={cy} r={r} stroke={color} strokeWidth={1.2} opacity={0.3} />
      <Path d={lit} fill={color} />
    </Svg>
  );
}
