import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { entriesOfDate, latestEntryOfDate, useApp } from '@/data/AppContext';
import { Card, EntrySummaryLine, SectionTitle } from '@/components/Card';
import { colors, MOOD_COLORS, MOOD_LABELS, radius } from '@/theme';
import { buildMonthGrid, shiftMonth, todayString, type MonthInfo } from '@/utils/date';

const WEEK_HEADER = ['一', '二', '三', '四', '五', '六', '日'];

export default function CalendarScreen() {
  const { entries } = useApp();
  const router = useRouter();
  const today = todayString();
  const now = new Date();
  const [month, setMonth] = useState<MonthInfo>({ year: now.getFullYear(), month: now.getMonth() + 1 });
  const [selected, setSelected] = useState<string>(today);

  const weeks = useMemo(() => buildMonthGrid(month), [month]);
  const selectedEntries = useMemo(() => entriesOfDate(entries, selected), [entries, selected]);

  const canGoNext = month.year < now.getFullYear() || (month.year === now.getFullYear() && month.month < now.getMonth() + 1);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card>
        {/* 月份切换 */}
        <View style={styles.monthRow}>
          <Pressable onPress={() => setMonth((m) => shiftMonth(m, -1))} style={styles.monthButton} accessibilityRole="button" accessibilityLabel="上个月">
            <Text style={styles.monthButtonText}>‹</Text>
          </Pressable>
          <Text style={styles.monthTitle}>{month.year}年{month.month}月</Text>
          <Pressable
            onPress={() => canGoNext && setMonth((m) => shiftMonth(m, 1))}
            style={[styles.monthButton, !canGoNext && styles.monthButtonDisabled]}
            disabled={!canGoNext}
            accessibilityRole="button"
            accessibilityLabel="下个月"
          >
            <Text style={styles.monthButtonText}>›</Text>
          </Pressable>
        </View>

        {/* 星期表头 */}
        <View style={styles.weekHeader}>
          {WEEK_HEADER.map((w) => (
            <Text key={w} style={styles.weekHeaderText}>{w}</Text>
          ))}
        </View>

        {/* 日期格子：按当天最后一次记录的情绪着色 */}
        {weeks.map((week, wi) => (
          <View key={wi} style={styles.weekRow}>
            {week.map((dateStr, di) => {
              if (dateStr == null) return <View key={di} style={styles.cell} />;
              const latest = latestEntryOfDate(entries, dateStr);
              const bg = latest?.mood != null ? MOOD_COLORS[latest.mood] : null;
              const isSelected = dateStr === selected;
              const isToday = dateStr === today;
              return (
                <Pressable
                  key={di}
                  style={[
                    styles.cell,
                    styles.dayCell,
                    bg != null && { backgroundColor: bg },
                    isToday && styles.todayCell,
                    isSelected && styles.selectedCell,
                  ]}
                  onPress={() => setSelected(dateStr)}
                  accessibilityRole="button"
                  accessibilityLabel={`${dateStr}${latest?.mood != null ? `，${MOOD_LABELS[latest.mood]}` : ''}`}
                >
                  <Text style={[styles.dayText, isSelected && styles.selectedDayText]}>
                    {Number(dateStr.slice(8))}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}

        {/* 图例 */}
        <View style={styles.legend}>
          {[1, 2, 3, 4, 5].map((level) => (
            <View key={level} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: MOOD_COLORS[level] ?? colors.border }]} />
              <Text style={styles.legendText}>{MOOD_LABELS[level]}</Text>
            </View>
          ))}
        </View>
      </Card>

      {/* 选中日期的记录 */}
      <Card>
        <SectionTitle title={`${selected.slice(0, 4)}/${selected.slice(5, 7)}/${selected.slice(8)} 的记录`} />
        {selectedEntries.length === 0 ? (
          <Text style={styles.emptyText}>这一天还没有记录。</Text>
        ) : (
          <View style={{ gap: 12 }}>
            {selectedEntries.map((e) => {
              const t = new Date(e.createdAt);
              const hm = `${t.getHours().toString().padStart(2, '0')}:${t.getMinutes().toString().padStart(2, '0')}`;
              return (
                <Link key={e.id} href={{ pathname: '/entry/[id]', params: { id: e.id } }} asChild>
                  <Pressable>
                    <EntrySummaryLine
                      color={e.mood != null ? MOOD_COLORS[e.mood] : null}
                      primary={`${hm} · ${e.mood != null ? MOOD_LABELS[e.mood] : '未选情绪'}`}
                      secondary={e.diaryText ? e.diaryText : undefined}
                    />
                  </Pressable>
                </Link>
              );
            })}
          </View>
        )}
        <Pressable
          style={styles.addButton}
          onPress={() => router.push({ pathname: '/entry/edit', params: { date: selected } })}
          accessibilityRole="button"
        >
          <Text style={styles.addButtonText}>{selectedEntries.length === 0 ? '补录这一天' : '再补录一条'}</Text>
        </Pressable>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 16, paddingBottom: 40 },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  monthButton: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  monthButtonDisabled: { opacity: 0.35 },
  monthButtonText: { fontSize: 20, color: colors.primary, fontWeight: '600', marginTop: -2 },
  monthTitle: { fontSize: 17, fontWeight: '700', color: colors.text },
  weekHeader: { flexDirection: 'row', marginBottom: 6 },
  weekHeaderText: { flex: 1, textAlign: 'center', fontSize: 12, color: colors.subtext },
  weekRow: { flexDirection: 'row' },
  cell: { flex: 1, aspectRatio: 1, margin: 2 },
  dayCell: { borderRadius: 10, backgroundColor: '#F3F2EF', alignItems: 'center', justifyContent: 'center' },
  todayCell: { borderWidth: 1.5, borderColor: colors.primary },
  selectedCell: { borderWidth: 2, borderColor: colors.text },
  dayText: { fontSize: 14, color: colors.text },
  selectedDayText: { fontWeight: '700' },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 11, color: colors.subtext },
  emptyText: { fontSize: 14, color: colors.subtext },
  addButton: {
    marginTop: 14,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radius.chip,
    paddingVertical: 10,
    alignItems: 'center',
    alignSelf: 'center',
    paddingHorizontal: 24,
  },
  addButtonText: { color: colors.primary, fontSize: 14, fontWeight: '600' },
});
