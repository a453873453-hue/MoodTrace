import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors } from '../tokens';

export interface MoodFaceProps {
  /** 1 非常低落 … 5 非常愉快 */
  level: number;
  size?: number;
  color?: string;
}

const CURVE = [-4.6, -2.2, 0, 2.4, 4.8];

/** 情绪表情：1-5 级线稿。1 闭眼皱眉，3 平静，5 开口笑 */
export function MoodFace({ level, size = 24, color = colors.ink }: MoodFaceProps) {
  const l = Math.min(5, Math.max(1, Math.round(level)));
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={9.2} stroke={color} strokeWidth={1.5} />
      {l === 1 ? (
        <>
          <Path d="M7.6 9.2 Q8.8 10.5 10 9.2" stroke={color} strokeWidth={1.5} strokeLinecap="round" />
          <Path d="M14 9.2 Q15.2 10.5 16.4 9.2" stroke={color} strokeWidth={1.5} strokeLinecap="round" />
        </>
      ) : (
        <>
          <Circle cx={8.8} cy={9.4} r={1.15} fill={color} />
          <Circle cx={15.2} cy={9.4} r={1.15} fill={color} />
        </>
      )}
      {l === 5 ? (
        <Path d="M8 14.2 H16 A4 4 0 0 1 8 14.2 Z" fill={color} />
      ) : (
        <Path d={`M8.2 15 Q12 ${15 + CURVE[l - 1]} 15.8 15`} stroke={color} strokeWidth={1.5} strokeLinecap="round" />
      )}
    </Svg>
  );
}
