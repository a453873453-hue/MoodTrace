import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useApp } from '@/data/AppContext';
import {
  colors, radius, Screen, SectionHeader, SegmentedControl, spacing, StatTile, Surface, Text, TopBar,
} from '@/design-system';
import { ENERGY_LABELS, MOOD_COLORS, MOOD_LABELS, SLEEP_QUALITY_LABELS } from '@/theme';
import { formatMinutes, todayString } from '@/utils/date';

const RANGES = [
  { value: '7', days: 7, label: '最近 7 天' },
  { value: '30', days: 30, label: '最近 30 天' },
  { value: '90', days: 90, label: '最近 90 天' },
] as const;

function DistributionBar({ label, count, total, color }: { label: string; count: number; total: number; color: string }) {
  const pct = total > 0 ? count / total : 0;
  return (
    <View style={styles.distRow}>
      <Text variant="caption" tone="inkSecondary" style={styles.distLabel}>
        {label}
      </Text>
      <View style={styles.distTrack}>
        <View style={[styles.distFill, { width: `${Math.max(pct * 100, count > 0 ? 4 : 0)}%`, backgroundColor: color }]} />
      </View>
      <Text variant="caption" style={styles.distCount}>
        {count}
      </Text>
    </View>
  );
}

export default function StatsScreen() {
  const { entries } = useApp();
  const [range, setRange] = useState<string>('30');
  const days = RANGES.find((r) => r.value === range)?.days ?? 30;

  const stats = useMemo(() => {
    // 仅使用用户实际填写的数据，不对缺失数据补值（PRD §4.3.6）
    const cutoff = new Date(todayString());
    cutoff.setDate(cutoff.getDate() - days + 1);
    const cutoffStr = `${cutoff.getFullYear()}-${String(cutoff.getMonth() + 1).padStart(2, '0')}-${String(cutoff.getDate()).padStart(2, '0')}`;
    const scoped = entries.filter((e) => e.date >= cutoffStr && e.date <= todayString());

    const recordDays = new Set(scoped.map((e) => e.date)).size;
    const moodEntries = scoped.filter((e) => e.mood != null);
    const moodDist = [1, 2, 3, 4, 5].map((level) => moodEntries.filter((e) => e.mood === level).length);
    const avgMood = moodEntries.length > 0 ? moodEntries.reduce((s, e) => s + (e.mood ?? 0), 0) / moodEntries.length : null;

    const sleepDurationEntries = scoped.filter((e) => e.sleepDuration != null);
    const avgSleep =
      sleepDurationEntries.length > 0
        ? Math.round(sleepDurationEntries.reduce((s, e) => s + (e.sleepDuration ?? 0), 0) / sleepDurationEntries.length)
        : null;
    const sleepQualityEntries = scoped.filter((e) => e.sleepQuality != null);
    const avgSleepQuality =
      sleepQualityEntries.length > 0
        ? sleepQualityEntries.reduce((s, e) => s + (e.sleepQuality ?? 0), 0) / sleepQualityEntries.length
        : null;

    const energyEntries = scoped.filter((e) => e.energy != null);
    const energyDist = [1, 2, 3, 4, 5].map((level) => energyEntries.filter((e) => e.energy === level).length);

    return { recordDays, total: scoped.length, moodDist, avgMood, avgSleep, avgSleepQuality, energyDist, moodCount: moodEntries.length, energyCount: energyEntries.length };
  }, [entries, days]);

  return (
    <Screen bottomInset={120}>
      <TopBar title="统计" />

      {/* 时间范围 */}
      <SegmentedControl options={RANGES} value={range} onChange={setRange} />

      {/* 概览 */}
      <Surface style={{ gap: spacing.md }}>
        <SectionHeader title="概览" />
        <View style={styles.overviewRow}>
          <View style={styles.flex}>
            <StatTile label="有记录天数" value={String(stats.recordDays)} />
          </View>
          <View style={styles.divider} />
          <View style={styles.flex}>
            <StatTile label="记录总条数" value={String(stats.total)} />
          </View>
          <View style={styles.divider} />
          <View style={styles.flex}>
            <StatTile label="平均情绪" value={stats.avgMood != null ? stats.avgMood.toFixed(1) : '—'} />
          </View>
        </View>
      </Surface>

      {/* 情绪分布 */}
      <Surface style={{ gap: spacing.md }}>
        <SectionHeader title="情绪分布" hint={`共 ${stats.moodCount} 条情绪记录`} />
        {stats.moodCount === 0 ? (
          <Text variant="body" tone="inkSecondary">
            该时间范围内暂无情绪记录。
          </Text>
        ) : (
          <View style={styles.distList}>
            {[1, 2, 3, 4, 5].map((level) => (
              <DistributionBar
                key={level}
                label={MOOD_LABELS[level] ?? ''}
                count={stats.moodDist[level - 1]}
                total={stats.moodCount}
                color={MOOD_COLORS[level] ?? colors.surfaceSunken}
              />
            ))}
          </View>
        )}
      </Surface>

      {/* 睡眠 */}
      <Surface style={{ gap: spacing.md }}>
        <SectionHeader title="睡眠" />
        <View style={styles.overviewRow}>
          <View style={styles.flex}>
            <StatTile label="平均睡眠时长" value={formatMinutes(stats.avgSleep) ?? '—'} icon="moon" />
          </View>
          <View style={styles.divider} />
          <View style={styles.flex}>
            <StatTile
              label="平均睡眠质量"
              value={stats.avgSleepQuality != null ? SLEEP_QUALITY_LABELS[Math.round(stats.avgSleepQuality)] ?? '—' : '—'}
              icon="cloud"
            />
          </View>
        </View>
      </Surface>

      {/* 精力分布 */}
      <Surface style={{ gap: spacing.md }}>
        <SectionHeader title="精力分布" hint={`共 ${stats.energyCount} 条精力记录`} />
        {stats.energyCount === 0 ? (
          <Text variant="body" tone="inkSecondary">
            该时间范围内暂无精力记录。
          </Text>
        ) : (
          <View style={styles.distList}>
            {[1, 2, 3, 4, 5].map((level) => (
              <DistributionBar
                key={level}
                label={ENERGY_LABELS[level] ?? ''}
                count={stats.energyDist[level - 1]}
                total={stats.energyCount}
                color={colors.accent}
              />
            ))}
          </View>
        )}
      </Surface>

      <Text variant="caption" tone="inkTertiary" align="center">
        统计仅基于你实际填写的数据，未记录的日期不被视为正常状态，也不做自动补值。趋势图与复诊报告将在后续版本提供。
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  overviewRow: { flexDirection: 'row', alignItems: 'stretch' },
  flex: { flex: 1 },
  divider: { width: StyleSheet.hairlineWidth, backgroundColor: colors.divider, marginHorizontal: spacing.sm },
  distList: { gap: spacing.sm },
  distRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  distLabel: { width: 64 },
  distTrack: { flex: 1, height: 10, borderRadius: radius.pill, backgroundColor: colors.surfaceSunken, overflow: 'hidden' },
  distFill: { height: 10, borderRadius: radius.pill },
  distCount: { width: 24, textAlign: 'right' },
});
