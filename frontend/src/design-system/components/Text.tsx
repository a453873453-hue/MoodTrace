import React from 'react';
import { Text as RNText, type TextProps, type TextStyle } from 'react-native';
import { colors, textStyle, type ColorToken, type TypographyVariant } from '../tokens';

export interface DsTextProps extends TextProps {
  variant?: TypographyVariant;
  /** 语义色令牌；深色/强调表面上用 inverse 或 accentDeep */
  tone?: ColorToken;
  align?: TextStyle['textAlign'];
}

/** 唯一允许使用的文字组件：统一字号、行高与颜色 */
export function Text({ variant = 'body', tone = 'ink', align, style, ...rest }: DsTextProps) {
  return (
    <RNText
      {...rest}
      style={[
        textStyle(variant),
        // 去掉 Android 默认的上下字体内边距，保证行内与图标、按钮里的文字垂直居中对齐
        styles.noFontPadding,
        variant === 'metric' && styles.tabular,
        { color: colors[tone], textAlign: align },
        style,
      ]}
    />
  );
}

const styles = {
  noFontPadding: { includeFontPadding: false },
  /** 数字等宽，表格与统计里上下对齐 */
  tabular: { fontVariant: ['tabular-nums' as const] },
};
