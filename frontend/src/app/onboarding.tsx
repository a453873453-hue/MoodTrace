import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '@/data/AppContext';
import { colors, MOOD_COLORS, radius } from '@/theme';

const FEATURES = [
  { title: '每日记录', desc: '情绪、睡眠、精力，一分钟完成' },
  { title: '日历回顾', desc: '用颜色看见过去每一天的状态' },
  { title: '复诊辅助', desc: '整理连续记录，向医生描述更准确' },
];

export default function OnboardingScreen() {
  const { completeOnboarding } = useApp();
  const router = useRouter();

  const start = async () => {
    await completeOnboarding();
    router.replace('/');
  };

  return (
    <View style={styles.screen}>
      <View style={styles.top}>
        <View style={styles.dotsRow}>
          {[1, 2, 3, 4, 5].map((i) => (
            <View key={i} style={[styles.dot, { backgroundColor: MOOD_COLORS[i] ?? colors.border }]} />
          ))}
        </View>
        <Text style={styles.brand}>MoodTrace</Text>
        <Text style={styles.slogan}>不再只靠记忆回答「我最近还好吗」</Text>
      </View>

      <View style={styles.features}>
        {FEATURES.map((f) => (
          <View key={f.title} style={styles.featureItem}>
            <Text style={styles.featureTitle}>{f.title}</Text>
            <Text style={styles.featureDesc}>{f.desc}</Text>
          </View>
        ))}
      </View>

      <View style={styles.bottom}>
        <Text style={styles.privacy}>
          你的记录保存在云端数据库，仅你本人可访问。本应用不提供医学诊断或治疗建议。
        </Text>
        <Pressable style={styles.startButton} onPress={start} accessibilityRole="button">
          <Text style={styles.startButtonText}>开始使用</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, padding: 28, justifyContent: 'space-between' },
  top: { alignItems: 'center', marginTop: 80, gap: 14 },
  dotsRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  dot: { width: 16, height: 16, borderRadius: 8 },
  brand: { fontSize: 36, fontWeight: '700', color: colors.primary, letterSpacing: 1 },
  slogan: { fontSize: 15, color: colors.subtext, textAlign: 'center' },
  features: { gap: 20, paddingHorizontal: 8 },
  featureItem: { gap: 4 },
  featureTitle: { fontSize: 17, fontWeight: '600', color: colors.text },
  featureDesc: { fontSize: 14, color: colors.subtext },
  bottom: { gap: 16, marginBottom: 24 },
  privacy: { fontSize: 12, color: colors.subtext, textAlign: 'center', lineHeight: 18 },
  startButton: { backgroundColor: colors.primary, borderRadius: radius.card, paddingVertical: 16, alignItems: 'center' },
  startButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
