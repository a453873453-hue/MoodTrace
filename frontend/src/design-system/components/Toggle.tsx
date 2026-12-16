import React from 'react';
import { Switch, type SwitchProps } from 'react-native';
import { colors } from '../tokens';

export type ToggleProps = Omit<SwitchProps, 'trackColor' | 'thumbColor' | 'ios_backgroundColor'>;

/** 开关：统一强调色 */
export function Toggle(props: ToggleProps) {
  return (
    <Switch
      {...props}
      trackColor={{ false: colors.surfaceSunken, true: colors.accent }}
      thumbColor={colors.surface}
      ios_backgroundColor={colors.surfaceSunken}
    />
  );
}
