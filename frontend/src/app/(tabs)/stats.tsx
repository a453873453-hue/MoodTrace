import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useApp } from '@/data/AppContext';
import {
  colors, LevelBars, MoodFace, MoonPhase, radius, Screen, SectionHeader, SegmentedControl, spacing, StatTile, Surface, Text, TopBar,
  useToast,
} from '@/design-system';
import { ENERGY_LABELS, MOOD_COLORS, MOOD_LABELS, SLEEP_QUALITY_LABELS } from '@/theme';
import { formatMinutes, todayString } from '@/utils/date';

const RANGES = [
  { value: '7', days: 7, label: '最近 7 天' },
  { value: '30', days: 30, label: '最近 30 天' },
  { value: '90', days: 90, label: '最近 90 天' },
] as const;

/** 一行分布：图标（点击有说明）+ 细条 + 数量 */
function DistributionRow({
  glyph, label, count, total, color, onPress,
}: {
  glyph: React.ReactNode;
  label: string;
  count: number;
  total: number;
  color: string;
  onPress: () => void;
}) {
  const pct = total > 0 ? count / total : 0;
  return (
    <View style={styles.distRow}>
      <Pressable onPress={onPress} hitSlop={8} accessibilityRole="button" accessibilityLabel={label} style={styles.glyph}>
        {glyph}
      </Pressable>
      <View style={styles.distTrack}>
        <View style={[styles.distFill, { width: `${Math.max(pct * 100, count > 0 ? 4 : 0)}%`, backgroundColor: color }]} />
      </View>
      <Text variant="caption" tone="inkSecondary" style={styles.distCount}>
        {count}
      </Text>
    </View>
  );
}

export default function StatsScreen() {
  const { entries } = useApp();
  const toast = useToast();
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

  const sleepQualityLevel = stats.avgSleepQuality != null ? Math.round(stats.avgSleepQuality) : null;
  const sleepQualityLabel = sleepQualityLevel != null ? SLEEP_QUALITY_LABELS[sleepQualityLevel] ?? '—' : '—';

  return (
    <Screen bottomInset={120}>
      <TopBar title="统计" />

      {/* 时间范围 */}
      <SegmentedControl options={RANGES} value={range} onChange={setRange} />

      {/* 概览 */}
      <Surface style={[styles.overviewRow, styles.overview]}>
        <View style={styles.flex}>
          <StatTile layout="stacked" icon="calendarDays" label="记录天数" value={String(stats.recordDays)} />
        </View>
        <View style={styles.divider} />
        <View style={styles.flex}>
          <StatTile layout="stacked" icon="list" label="记录条数" value={String(stats.total)} />
        </View>
        <View style={styles.divider} />
        <View style={styles.flex}>
          <StatTile layout="stacked" icon="heart" label="平均情绪" value={stats.avgMood != null ? stats.avgMood.toFixed(1) : '—'} />
        </View>
      </Surface>

      {/* 情绪分布：表情图标代替文字，点击图标有说明 */}
      <Surface style={{ gap: spacing.md }}>
        <SectionHeader title="情绪分布" hint={`共 ${stats.moodCount} 条`} />
        {stats.moodCount === 0 ? (
          <Text variant="body" tone="inkSecondary">
            暂无情绪记录
          </Text>
        ) : (
          <View style={styles.distList}>
            {[1, 2, 3, 4, 5].map((level) => (
              <DistributionRow
                key={level}
                glyph={<MoodFace level={level} size={26} />}
                label={MOOD_LABELS[level] ?? ''}
                count={stats.moodDist[level - 1]}
                total={stats.moodCount}
                color={MOOD_COLORS[level] ?? colors.surfaceSunken}
                onPress={() => toast.show(MOOD_LABELS[level] ?? '')}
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
            <StatTile icon="moon" label="平均时长" valueVariant="heading" value={formatMinutes(stats.avgSleep) ?? '—'} />
          </View>
          <View style={styles.divider} />
          <View style={styles.flex}>
            <StatTile
              label="平均质量"
              valueVariant="heading"
              value={sleepQualityLabel}
              glyph={sleepQualityLevel != null ? <MoonPhase level={sleepQualityLevel} size={26} /> : undefined}
              onGlyphPress={() => toast.show(sleepQualityLabel)}
            />
          </View>
        </View>
      </Surface>

      {/* 精力分布 */}
      <Surface style={{ gap: spacing.md }}>
        <SectionHeader title="精力分布" hint={`共 ${stats.energyCount} 条`} />
        {stats.energyCount === 0 ? (
          <Text variant="body" tone="inkSecondary">
            暂无精力记录
          </Text>
        ) : (
          <View style={styles.distList}>
            {[1, 2, 3, 4, 5].map((level) => (
              <DistributionRow
                key={level}
                glyph={<LevelBars level={level} size={26} />}
                label={ENERGY_LABELS[level] ?? ''}
                count={stats.energyDist[level - 1]}
                total={stats.energyCount}
                color={colors.accent}
                onPress={() => toast.show(ENERGY_LABELS[level] ?? '')}
              />
            ))}
          </View>
        )}
      </Surface>

      <Text variant="caption" tone="inkTertiary" align="center">
        只统计你填过的数据，未记录的日期不做补值。
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  overviewRow: { flexDirection: 'row', alignItems: 'stretch' },
  overview: { paddingVertical: spacing.lg },
  flex: { flex: 1 },
  divider: { width: StyleSheet.hairlineWidth, backgroundColor: colors.divider, marginHorizontal: spacing.sm },
  distList: { gap: spacing.sm },
  distRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  glyph: { width: 28, alignItems: 'center' },
  distTrack: { flex: 1, height: 6, borderRadius: radius.pill, backgroundColor: colors.surfaceSunken, overflow: 'hidden' },
  distFill: { height: 6, borderRadius: radius.pill },
  distCount: { width: 24, textAlign: 'right' },
});
