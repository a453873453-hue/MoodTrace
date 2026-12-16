import React from 'react';
import { StyleSheet, View } from 'react-native';
import { moodScale, spacing, Text } from '@/design-system';

export interface BrandMarkProps {
  /** 是否显示文字标识 */
  showWordmark?: boolean;
  size?: 'md' | 'lg';
}

/** 品牌标识：五个情绪色圆点 + MoodTrace 字标 */
export function BrandMark({ showWordmark = true, size = 'md' }: BrandMarkProps) {
  const dot = size === 'lg' ? 16 : 12;
  return (
    <View style={styles.container}>
      <View style={styles.dots}>
        {[1, 2, 3, 4, 5].map((i) => (
          <View key={i} style={{ width: dot, height: dot, borderRadius: dot / 2, backgroundColor: moodScale[i] ?? undefined }} />
        ))}
      </View>
      {showWordmark ? (
        <Text variant={size === 'lg' ? 'display' : 'title'} tone="accentDeep" style={styles.wordmark}>
          MoodTrace
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: spacing.md },
  dots: { flexDirection: 'row', gap: spacing.sm },
  wordmark: { fontWeight: '600', letterSpacing: 0.5 },
});
