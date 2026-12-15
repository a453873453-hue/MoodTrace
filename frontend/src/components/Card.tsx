import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '../theme';

/** 通用卡片容器 */
export function Card({ children, style }: { children: React.ReactNode; style?: object }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

/** 卡片内的小节标题 */
export function SectionTitle({ title, hint }: { title: string; hint?: string }) {
  return (
    <View style={styles.titleWrap}>
      <Text style={styles.title}>{title}</Text>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

/** 情绪色圆点 + 文案摘要行 */
export function EntrySummaryLine({ color, primary, secondary }: { color: string | null; primary: string; secondary?: string }) {
  return (
    <View style={styles.summaryRow}>
      <View style={[styles.summaryDot, { backgroundColor: color ?? colors.border }]} />
      <View style={{ flex: 1 }}>
        <Text style={styles.summaryPrimary}>{primary}</Text>
        {secondary ? <Text style={styles.summarySecondary} numberOfLines={1}>{secondary}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },
  titleWrap: { marginBottom: 12, gap: 4 },
  title: { fontSize: 15, fontWeight: '600', color: colors.text },
  hint: { fontSize: 12, color: colors.subtext },
  summaryRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  summaryDot: { width: 10, height: 10, borderRadius: 5 },
  summaryPrimary: { fontSize: 15, color: colors.text, fontWeight: '500' },
  summarySecondary: { fontSize: 12, color: colors.subtext, marginTop: 2 },
});
