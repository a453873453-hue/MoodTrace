import React, { useMemo } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors, moodScale } from '../tokens';

export interface MoodWaveProps {
  width?: number;
  height?: number;
  /** 波浪振幅（dp） */
  amplitude?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * 品牌图形：一条细的情绪波纹，五个情绪色圆点落在波上。
 * 呼应应用图标里的波纹。只做装饰，不承载信息。
 */
export function MoodWave({ width = 200, height = 52, amplitude = 13, style }: MoodWaveProps) {
  const { d, points } = useMemo(() => {
    const cy = height / 2;
    const wave = (x: number) =>
      cy + amplitude * Math.sin((x / width) * Math.PI * 2.5 + Math.PI * 0.15) * (0.3 + 0.7 * Math.sin((x / width) * Math.PI));
    const steps = 72;
    let path = '';
    for (let i = 0; i <= steps; i++) {
      const x = (i / steps) * width;
      path += `${i === 0 ? 'M' : ' L'} ${x.toFixed(1)} ${wave(x).toFixed(1)}`;
    }
    const dots = [0.08, 0.29, 0.5, 0.71, 0.92].map((t) => ({ x: t * width, y: wave(t * width) }));
    return { d: path, points: dots };
  }, [width, height, amplitude]);

  return (
    <View style={[{ width, height }, style]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={width} height={height}>
        <Path d={d} stroke={colors.accent} strokeOpacity={0.5} strokeWidth={1.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p, i) => (
          <React.Fragment key={i}>
            <Circle cx={p.x} cy={p.y} r={7.5} fill={colors.canvas} />
            <Circle cx={p.x} cy={p.y} r={5} fill={moodScale[i + 1] ?? colors.accent} />
          </React.Fragment>
        ))}
      </Svg>
    </View>
  );
}
