import React from 'react';
import Svg, { Rect } from 'react-native-svg';
import { colors } from '../tokens';

export interface LevelBarsProps {
  /** 1-5 级 */
  level: number;
  size?: number;
  color?: string;
}

const HEIGHTS = [5, 8, 11, 14, 17];

/** 等级条：五根递增的柱子，填充到当前等级（精力等"强度"型指标） */
export function LevelBars({ level, size = 24, color = colors.ink }: LevelBarsProps) {
  const l = Math.min(5, Math.max(0, Math.round(level)));
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {HEIGHTS.map((h, i) => (
        <Rect key={i} x={3.5 + i * 3.8} y={20 - h} width={2.4} height={h} rx={1.2} fill={color} opacity={i < l ? 1 : 0.2} />
      ))}
    </Svg>
  );
}
