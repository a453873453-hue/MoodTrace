import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useApp } from '@/data/AppContext';
import { Card, SectionTitle } from '@/components/Card';
import { colors, ENERGY_LABELS, MOOD_COLORS, MOOD_LABELS, radius, SLEEP_QUALITY_LABELS } from '@/theme';
import { formatMinutes, todayString } from '@/utils/date';

const RANGES = [
  { days: 7, label: '最近 7 天' },
  { days: 30, label: '最近 30 天' },
  { days: 90, label: '最近 90 天' },
];

function DistributionBar({ label, count, total, color }: { label: string; count: number; total: number; color: string }) {
  const pct = total > 0 ? count / total : 0;
  return (
    <View style={styles.distRow}>
      <Text style={styles.distLabel}>{label}</Text>
      <View style={styles.distTrack}>
        <View style={[styles.distFill, { width: `${Math.max(pct * 100, count > 0 ? 4 : 0)}%`, backgroundColor: color }]} />
      </View>
      <Text style={styles.distCount}>{count}</Text>
    </View>
  );
}

export default function StatsScreen() {
  const { entries } = useApp();
  const [days, setDays] = useState(30);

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
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* 时间范围 */}
      <View style={styles.rangeRow}>
        {RANGES.map((r) => (
          <Pressable
            key={r.days}
            style={[styles.rangeChip, days === r.days && styles.rangeChipSelected]}
            onPress={() => setDays(r.days)}
            accessibilityRole="button"
          >
            <Text style={[styles.rangeText, days === r.days && styles.rangeTextSelected]}>{r.label}</Text>
          </Pressable>
        ))}
      </View>

      {/* 概览 */}
      <Card>
        <SectionTitle title="概览" />
        <View style={styles.overviewRow}>
          <View style={styles.overviewItem}>
            <Text style={styles.overviewValue}>{stats.recordDays}</Text>
            <Text style={styles.overviewLabel}>有记录天数</Text>
          </View>
          <View style={styles.overviewItem}>
            <Text style={styles.overviewValue}>{stats.total}</Text>
            <Text style={styles.overviewLabel}>记录总条数</Text>
          </View>
          <View style={styles.overviewItem}>
            <Text style={styles.overviewValue}>{stats.avgMood != null ? stats.avgMood.toFixed(1) : '—'}</Text>
            <Text style={styles.overviewLabel}>平均情绪</Text>
          </View>
        </View>
      </Card>

      {/* 情绪分布 */}
      <Card>
        <SectionTitle title="情绪分布" hint={`共 ${stats.moodCount} 条情绪记录`} />
        {stats.moodCount === 0 ? (
          <Text style={styles.emptyText}>该时间范围内暂无情绪记录。</Text>
        ) : (
          <View style={{ gap: 10 }}>
            {[1, 2, 3, 4, 5].map((level) => (
              <DistributionBar
                key={level}
                label={MOOD_LABELS[level] ?? ''}
                count={stats.moodDist[level - 1]}
                total={stats.moodCount}
                color={MOOD_COLORS[level] ?? colors.border}
              />
            ))}
          </View>
        )}
      </Card>

      {/* 睡眠 */}
      <Card>
        <SectionTitle title="睡眠" />
        <View style={styles.sleepRow}>
          <View style={styles.overviewItem}>
            <Text style={styles.overviewValue}>{formatMinutes(stats.avgSleep) ?? '—'}</Text>
            <Text style={styles.overviewLabel}>平均睡眠时长</Text>
          </View>
          <View style={styles.overviewItem}>
            <Text style={styles.overviewValue}>
              {stats.avgSleepQuality != null ? SLEEP_QUALITY_LABELS[Math.round(stats.avgSleepQuality)] : '—'}
            </Text>
            <Text style={styles.overviewLabel}>平均睡眠质量</Text>
          </View>
        </View>
      </Card>

      {/* 精力分布 */}
      <Card>
        <SectionTitle title="精力分布" hint={`共 ${stats.energyCount} 条精力记录`} />
        {stats.energyCount === 0 ? (
          <Text style={styles.emptyText}>该时间范围内暂无精力记录。</Text>
        ) : (
          <View style={{ gap: 10 }}>
            {[1, 2, 3, 4, 5].map((level) => (
              <DistributionBar
                key={level}
                label={ENERGY_LABELS[level] ?? ''}
                count={stats.energyDist[level - 1]}
                total={stats.energyCount}
                color={colors.primary}
              />
            ))}
          </View>
        )}
      </Card>

      <Text style={styles.disclaimer}>
        统计仅基于你实际填写的数据，未记录的日期不被视为正常状态，也不做自动补值。趋势图与复诊报告将在后续版本提供。
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 16, paddingBottom: 40 },
  rangeRow: { flexDirection: 'row', gap: 8 },
  rangeChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radius.chip,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    alignItems: 'center',
  },
  rangeChipSelected: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  rangeText: { fontSize: 13, color: colors.subtext },
  rangeTextSelected: { color: colors.primary, fontWeight: '600' },
  overviewRow: { flexDirection: 'row' },
  sleepRow: { flexDirection: 'row' },
  overviewItem: { flex: 1, alignItems: 'center', gap: 4 },
  overviewValue: { fontSize: 20, fontWeight: '700', color: colors.text },
  overviewLabel: { fontSize: 12, color: colors.subtext },
  distRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  distLabel: { width: 64, fontSize: 12, color: colors.subtext },
  distTrack: { flex: 1, height: 10, borderRadius: 5, backgroundColor: '#F3F2EF', overflow: 'hidden' },
  distFill: { height: 10, borderRadius: 5 },
  distCount: { width: 24, fontSize: 12, color: colors.text, textAlign: 'right' },
  emptyText: { fontSize: 13, color: colors.subtext },
  disclaimer: { fontSize: 11, color: colors.subtext, lineHeight: 17, textAlign: 'center' },
});
