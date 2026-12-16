import React from 'react';
import { Feather } from '@expo/vector-icons';
import { colors, layout, type ColorToken } from '../tokens';

export type IconName = React.ComponentProps<typeof Feather>['name'];

export interface IconProps {
  name: IconName;
  size?: number;
  tone?: ColorToken;
  color?: string;
}

/** 细线图标（Feather，2px 线性）。全 App 图标统一从这里取 */
export function Icon({ name, size = layout.icon, tone = 'ink', color }: IconProps) {
  return <Feather name={name} size={size} color={color ?? colors[tone]} />;
}
