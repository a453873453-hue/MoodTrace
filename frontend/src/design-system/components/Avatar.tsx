import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { colors, gradients, shadows } from '../tokens';

export interface AvatarProps {
  /** 昵称 / 邮箱；取首字符作为头像文字 */
  name?: string;
  uri?: string | null;
  size?: number;
}

/** 头像（圆角方块）：有图片用图片，否则显示首字符（强调渐变底） */
export function Avatar({ name, uri, size = 52 }: AvatarProps) {
  const borderRadius = Math.round(size * 0.34);
  if (uri) {
    return <Image source={{ uri }} style={{ width: size, height: size, borderRadius }} accessibilityLabel="头像" />;
  }
  const initial = (name ?? '').trim().charAt(0).toUpperCase();
  return (
    <View
      style={[styles.fallback, { width: size, height: size, borderRadius, backgroundImage: gradients.accent }, shadows.glow]}
      accessibilityLabel="头像"
    >
      <Text style={[styles.initial, { fontSize: Math.round(size * 0.4) }]}>{initial || 'M'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.accent },
  initial: { color: colors.inkInverse, fontWeight: '300' },
});
