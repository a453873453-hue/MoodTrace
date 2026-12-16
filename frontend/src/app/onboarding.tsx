import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '@/data/AppContext';
import { BrandMark } from '@/components/BrandMark';
import { Button, colors, Icon, radius, Screen, spacing, Text, type IconName } from '@/design-system';

const FEATURES: { icon: IconName; title: string; desc: string }[] = [
  { icon: 'notebook', title: '每日记录', desc: '情绪、睡眠、精力，一分钟完成' },
  { icon: 'calendarDays', title: '日历回顾', desc: '用颜色看见过去每一天的状态' },
  { icon: 'stethoscope', title: '复诊辅助', desc: '整理连续记录，向医生描述更准确' },
];

export default function OnboardingScreen() {
  const { completeOnboarding } = useApp();
  const router = useRouter();

  const start = async () => {
    await completeOnboarding();
    router.replace('/');
  };

  return (
    <Screen scroll={false} contentStyle={styles.content}>
      <View style={styles.top}>
        <BrandMark size="lg" wave />
        <Text variant="body" tone="inkSecondary" align="center">
          不再只靠记忆回答「我最近还好吗」
        </Text>
      </View>

      <View style={styles.features}>
        {FEATURES.map((f) => (
          <View key={f.title} style={styles.feature}>
            <View style={styles.iconWrap}>
              <Icon name={f.icon} size={22} tone="accentDeep" />
            </View>
            <View style={styles.featureText}>
              <Text variant="bodyStrong">{f.title}</Text>
              <Text variant="caption" tone="inkSecondary">
                {f.desc}
              </Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.bottom}>
        <Text variant="caption" tone="inkTertiary" align="center">
          你的记录保存在云端数据库，仅你本人可访问。本应用不提供医学诊断或治疗建议。
        </Text>
        <Button label="开始使用" onPress={() => void start()} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, justifyContent: 'space-between', paddingVertical: spacing.xxl },
  top: { alignItems: 'center', gap: spacing.md, marginTop: spacing.xxl },
  features: { gap: spacing.lg, paddingHorizontal: spacing.xs },
  feature: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: { flex: 1, gap: 2 },
  bottom: { gap: spacing.md },
});
