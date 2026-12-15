import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { entriesOfDate, useApp } from '@/data/AppContext';
import { Card, EntrySummaryLine, SectionTitle } from '@/components/Card';
import { colors, ENERGY_LABELS, MOOD_COLORS, MOOD_LABELS, radius, SLEEP_QUALITY_LABELS } from '@/theme';
import { formatCNDate, formatMinutes, formatTimeHM, todayString } from '@/utils/date';

export default function TodayScreen() {
  const { entries, profile, medications, doseLogs, checkinMode } = useApp();
  const router = useRouter();
  const today = todayString();
  const todayEntries = entriesOfDate(entries, today);
  const latest = todayEntries.length > 0 ? todayEntries[todayEntries.length - 1] : null;

  // 小成就：开启打卡模式且今天全部提醒已打卡
  const medAchievement = (() => {
    if (!checkinMode) return false;
    const logIds = new Set(doseLogs.filter((l) => l.scheduledDate === today).map((l) => l.reminderId));
    const total = medications.reduce((n, m) => n + m.reminders.length, 0);
    return total > 0 && medications.every((m) => m.reminders.every((r) => logIds.has(r.id)));
  })();

  const timeOf = (ts: number) => {
    const d = new Date(ts);
    return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        {profile.nickname ? <Text style={styles.greeting}>你好，{profile.nickname}</Text> : null}
        <Text style={styles.date}>{formatCNDate(today)}</Text>
      </View>

      {/* 今日记录状态 */}
      <Card>
        {latest == null ? (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyTitle}>今天还没有记录</Text>
            <Text style={styles.emptyHint}>花 1 分钟，记录一下今天的状态吧。</Text>
          </View>
        ) : (
          <View style={{ gap: 14 }}>
            <Text style={styles.statusTitle}>今天已记录 {todayEntries.length} 次</Text>
            <View style={styles.chipsRow}>
              {latest.mood != null && (
                <View style={[styles.chip, { backgroundColor: MOOD_COLORS[latest.mood] ?? colors.border }]}>
                  <Text style={styles.chipText}>情绪 · {MOOD_LABELS[latest.mood]}</Text>
                </View>
              )}
              {latest.energy != null && (
                <View style={[styles.chip, styles.chipPlain]}>
                  <Text style={styles.chipText}>精力 · {ENERGY_LABELS[latest.energy]}</Text>
                </View>
              )}
              {latest.sleepQuality != null && (
                <View style={[styles.chip, styles.chipPlain]}>
                  <Text style={styles.chipText}>睡眠 · {SLEEP_QUALITY_LABELS[latest.sleepQuality]}</Text>
                </View>
              )}
            </View>
            {(latest.sleepStart != null || latest.sleepDuration != null) && (
              <Text style={styles.sleepLine}>
                {formatTimeHM(latest.sleepStart) ?? '?'} 入睡
                {formatTimeHM(latest.sleepEnd) ? ` · ${formatTimeHM(latest.sleepEnd)} 起床` : ''}
                {formatMinutes(latest.sleepDuration) ? ` · 共 ${formatMinutes(latest.sleepDuration)}` : ''}
              </Text>
            )}
            <Text style={styles.latestHint}>最近一次记录于 {timeOf(latest.createdAt)}</Text>
          </View>
        )}
      </Card>

      {/* 记录入口 */}
      {medAchievement ? (
        <Card style={styles.achievementCard}>
          <Text style={styles.achievementText}>今天的药都按时吃完了，给自己一点肯定 🌿</Text>
        </Card>
      ) : null}

      <Pressable
        style={styles.primaryButton}
        onPress={() => router.push({ pathname: '/entry/edit', params: { date: today } })}
        accessibilityRole="button"
      >
        <Text style={styles.primaryButtonText}>{latest == null ? '记录今天状态' : '再记录一次'}</Text>
      </Pressable>

      {/* 今日全部记录 */}
      {todayEntries.length > 0 && (
        <Card>
          <SectionTitle title="今日记录" hint="同一天的多条记录按时间排列" />
          <View style={{ gap: 12 }}>
            {todayEntries.map((e) => (
              <Link key={e.id} href={{ pathname: '/entry/[id]', params: { id: e.id } }} asChild>
                <Pressable>
                  <EntrySummaryLine
                    color={e.mood != null ? MOOD_COLORS[e.mood] : null}
                    primary={`${timeOf(e.createdAt)} · ${e.mood != null ? MOOD_LABELS[e.mood] : '未选情绪'}`}
                    secondary={e.diaryText ? e.diaryText : undefined}
                  />
                </Pressable>
              </Link>
            ))}
          </View>
        </Card>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 16, paddingBottom: 40 },
  header: { gap: 4, paddingTop: 4 },
  greeting: { fontSize: 15, color: colors.primary, fontWeight: '600' },
  date: { fontSize: 20, fontWeight: '700', color: colors.text },
  emptyWrap: { alignItems: 'center', paddingVertical: 16, gap: 8 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: colors.text },
  emptyHint: { fontSize: 13, color: colors.subtext },
  statusTitle: { fontSize: 15, fontWeight: '600', color: colors.text },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.chip },
  chipPlain: { backgroundColor: colors.primarySoft },
  chipText: { fontSize: 12, color: colors.text, fontWeight: '500' },
  sleepLine: { fontSize: 13, color: colors.subtext },
  latestHint: { fontSize: 12, color: colors.subtext },
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.card,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  achievementCard: { backgroundColor: colors.primarySoft, borderColor: colors.primarySoft },
  achievementText: { fontSize: 14, color: colors.primary, fontWeight: '500', lineHeight: 22 },
});
