import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { entriesOfDate, useApp } from '@/data/AppContext';
import { useSession } from '@/data/session';
import { EntryRow } from '@/components/EntryRow';
import type { DailyEntry } from '@/data/types';
import {
  Avatar, BarChart, colors, EmptyState, Icon, radius, Screen, SectionHeader, shadows, spacing, StepChart, Surface, Text,
} from '@/design-system';
import { ENERGY_LABELS, levelToPercent, MOOD_COLORS, MOOD_LABELS, SLEEP_QUALITY_LABELS } from '@/theme';
import { addDays, formatCNDate, formatMinutes, formatTimeHM, todayString } from '@/utils/date';

type Metric = 'mood' | 'energy';

const timeOf = (ts: number) => {
  const d = new Date(ts);
  return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
};

/** 某天各条记录中该指标的最后一次非空值（不补值） */
function lastValueOfDay(entries: DailyEntry[], date: string, metric: Metric): number | null {
  const list = entriesOfDate(entries, date);
  for (let i = list.length - 1; i >= 0; i--) {
    const v = list[i][metric];
    if (v != null) return v;
  }
  return null;
}

/** 近 7 天（含今天）该指标的每日最后值 */
function weekSeries(entries: DailyEntry[], today: string, metric: Metric): (number | null)[] {
  return Array.from({ length: 7 }, (_, i) => lastValueOfDay(entries, addDays(today, i - 6), metric));
}

const WEEK_LABELS = { start: '7 天前', middle: '3 天前', end: '今天' };

export default function TodayScreen() {
  const { entries, profile, medications, doseLogs, checkinMode } = useApp();
  const { email } = useSession();
  const router = useRouter();
  const today = todayString();
  const yesterday = addDays(today, -1);
  const todayEntries = entriesOfDate(entries, today);
  const latest = todayEntries.length > 0 ? todayEntries[todayEntries.length - 1] : null;

  const metrics = {
    mood: lastValueOfDay(entries, today, 'mood'),
    energy: lastValueOfDay(entries, today, 'energy'),
    moodPrev: lastValueOfDay(entries, yesterday, 'mood'),
    energyPrev: lastValueOfDay(entries, yesterday, 'energy'),
    moodWeek: weekSeries(entries, today, 'mood'),
    energyWeek: weekSeries(entries, today, 'energy'),
  };

  // 小成就：开启打卡模式且今天全部提醒已打卡
  const medAchievement = (() => {
    if (!checkinMode) return false;
    const logIds = new Set(doseLogs.filter((l) => l.scheduledDate === today).map((l) => l.reminderId));
    const total = medications.reduce((n, m) => n + m.reminders.length, 0);
    return total > 0 && medications.every((m) => m.reminders.every((r) => logIds.has(r.id)));
  })();

  const moodCaption = (() => {
    if (metrics.mood == null) return '今天还没有记录情绪';
    if (metrics.moodPrev == null) return '昨天没有记录';
    if (metrics.mood > metrics.moodPrev) return '比昨天更好';
    if (metrics.mood < metrics.moodPrev) return '比昨天低一些';
    return '与昨天相同';
  })();

  const energyCaption = (() => {
    if (metrics.energy == null) return '今天还没有记录精力';
    if (metrics.energyPrev == null) return '昨天没有记录';
    const diff = (metrics.energy - metrics.energyPrev) * 20;
    if (diff > 0) return `较昨天 +${diff}%`;
    if (diff < 0) return `较昨天 −${Math.abs(diff)}%`;
    return '与昨天相同';
  })();

  const sleepInfo = (() => {
    if (!latest) return null;
    if (latest.sleepStart == null && latest.sleepEnd == null && latest.sleepDuration == null && latest.sleepQuality == null) return null;
    const times = [
      latest.sleepStart != null || latest.sleepEnd != null
        ? `${formatTimeHM(latest.sleepStart) ?? '?'} 入睡 · ${formatTimeHM(latest.sleepEnd) ?? '?'} 起床`
        : null,
      latest.sleepQuality != null ? `睡眠质量${SLEEP_QUALITY_LABELS[latest.sleepQuality]}` : null,
    ].filter(Boolean);
    return { duration: formatMinutes(latest.sleepDuration) ?? '未填写时长', detail: times.join(' · ') };
  })();

  return (
    <Screen bottomInset={120}>
      {/* 问候 */}
      <View style={styles.header}>
        <View style={styles.greeting}>
          <Text variant="display">{profile.nickname ? `你好，${profile.nickname}` : '你好'}</Text>
          <Text variant="body" tone="inkSecondary">
            今天感觉怎么样？
          </Text>
          <Text variant="caption" tone="inkTertiary">
            {formatCNDate(today)}
          </Text>
        </View>
        <Pressable onPress={() => router.push('/profile')} accessibilityRole="button" accessibilityLabel="我的">
          <Avatar name={profile.nickname || email || undefined} />
        </Pressable>
      </View>

      {/* 记录入口 */}
      <Surface variant="muted" padding="md" onPress={() => router.push({ pathname: '/entry/edit', params: { date: today } })}>
        <View style={styles.checkin}>
          <View style={styles.checkinText}>
            <Text variant="bodyStrong">{latest == null ? '记录今天状态' : '再记录一次'}</Text>
            <Text variant="caption" tone="inkSecondary">
              只需要一分钟
            </Text>
          </View>
          <View style={styles.arrowBox}>
            <Icon name="arrowRight" size={20} />
          </View>
        </View>
      </Surface>

      {latest == null ? (
        <Surface>
          <EmptyState icon="notebook" title="今天还没有记录" description="花 1 分钟，记录一下今天的状态吧。" />
        </Surface>
      ) : (
        <>
          {/* 情绪 / 精力 */}
          <View style={styles.tiles}>
            <Surface variant="accent" padding="md" style={styles.tile}>
              <View style={styles.tileHeader}>
                <Text variant="label" tone="inkInverseSoft">
                  情绪
                </Text>
                <View style={styles.inverseBadge}>
                  <Icon name="heart" size={16} tone="inkInverse" />
                </View>
              </View>
              <Text variant="title" tone="inkInverse">
                {metrics.mood != null ? MOOD_LABELS[metrics.mood] : '未记录'}
              </Text>
              <Text variant="caption" tone="inkInverseSoft">
                {moodCaption}
              </Text>
              <View style={styles.tileChart}>
                <StepChart values={metrics.moodWeek} min={1} max={5} color={colors.inkInverse} labelTone="inkInverseSoft" labels={WEEK_LABELS} />
              </View>
            </Surface>

            <Surface padding="md" style={styles.tile}>
              <View style={styles.tileHeader}>
                <Text variant="label" tone="inkSecondary">
                  精力
                </Text>
                <View style={styles.badge}>
                  <Icon name="zap" size={16} tone="inkSecondary" />
                </View>
              </View>
              <Text variant="metric">{metrics.energy != null ? `${levelToPercent(metrics.energy)}%` : '—'}</Text>
              <Text variant="caption" tone="inkSecondary">
                {metrics.energy != null ? `${ENERGY_LABELS[metrics.energy]} · ${energyCaption}` : energyCaption}
              </Text>
              <View style={styles.tileChart}>
                <BarChart values={metrics.energyWeek} highlightIndex={6} labels={WEEK_LABELS} />
              </View>
            </Surface>
          </View>

          {sleepInfo ? (
            <Surface padding="md">
              <View style={styles.sleepRow}>
                <View style={styles.badgeLarge}>
                  <Icon name="moon" size={20} tone="inkSecondary" />
                </View>
                <View style={styles.sleepText}>
                  <Text variant="bodyStrong">昨晚睡眠</Text>
                  {sleepInfo.detail ? (
                    <Text variant="caption" tone="inkSecondary">
                      {sleepInfo.detail}
                    </Text>
                  ) : null}
                </View>
                <Text variant="bodyStrong">{sleepInfo.duration}</Text>
              </View>
            </Surface>
          ) : null}

          <Text variant="caption" tone="inkTertiary">
            最近一次记录于 {timeOf(latest.createdAt)}
          </Text>
        </>
      )}

      {medAchievement ? (
        <Surface variant="accentSoft" padding="md">
          <View style={styles.achievement}>
            <View style={styles.badge}>
              <Icon name="award" size={18} tone="accentDeep" />
            </View>
            <Text variant="body" tone="accentDeep" style={styles.achievementText}>
              今天的药都按时吃完了，给自己一点肯定 🌿
            </Text>
          </View>
        </Surface>
      ) : null}

      {/* 今日全部记录 */}
      {todayEntries.length > 0 ? (
        <>
          <SectionHeader title="今日记录" hint="同一天的多条记录按时间排列" />
          <Surface padding="none">
            {todayEntries.map((e, i) => (
              <EntryRow
                key={e.id}
                color={e.mood != null ? MOOD_COLORS[e.mood] : null}
                primary={`${timeOf(e.createdAt)} · ${e.mood != null ? MOOD_LABELS[e.mood] : '未选情绪'}`}
                secondary={e.diaryText || undefined}
                divider={i < todayEntries.length - 1}
                onPress={() => router.push({ pathname: '/entry/[id]', params: { id: e.id } })}
              />
            ))}
          </Surface>
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.md, paddingTop: spacing.xs },
  greeting: { flex: 1, gap: 2 },
  checkin: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  checkinText: { flex: 1, gap: 2 },
  arrowBox: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.card,
  },
  tiles: { flexDirection: 'row', gap: spacing.sm },
  tile: { flex: 1, gap: spacing.xs, minHeight: 208 },
  tileHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tileChart: { marginTop: 'auto' },
  badge: {
    width: 28,
    height: 28,
    borderRadius: radius.xs,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeLarge: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inverseBadge: {
    width: 28,
    height: 28,
    borderRadius: radius.xs,
    backgroundColor: colors.inverseMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sleepRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  sleepText: { flex: 1, gap: 2 },
  achievement: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  achievementText: { flex: 1 },
});
