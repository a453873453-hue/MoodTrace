import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { entriesOfDate, latestEntryOfDate, useApp } from '@/data/AppContext';
import { EntryRow } from '@/components/EntryRow';
import { Button, colors, IconButton, MoodFace, radius, Screen, SectionHeader, spacing, Surface, Text, TopBar, useToast } from '@/design-system';
import { MOOD_COLORS, MOOD_LABELS } from '@/theme';
import { buildMonthGrid, shiftMonth, todayString, type MonthInfo } from '@/utils/date';

const WEEK_HEADER = ['一', '二', '三', '四', '五', '六', '日'];

export default function CalendarScreen() {
  const { entries } = useApp();
  const router = useRouter();
  const toast = useToast();
  const today = todayString();
  const now = new Date();
  const [month, setMonth] = useState<MonthInfo>({ year: now.getFullYear(), month: now.getMonth() + 1 });
  const [selected, setSelected] = useState<string>(today);

  const weeks = useMemo(() => buildMonthGrid(month), [month]);
  const selectedEntries = useMemo(() => entriesOfDate(entries, selected), [entries, selected]);

  const canGoNext = month.year < now.getFullYear() || (month.year === now.getFullYear() && month.month < now.getMonth() + 1);

  return (
    <Screen bottomInset={120}>
      <TopBar title="日历" />

      <Surface style={{ gap: spacing.sm }}>
        {/* 月份切换 */}
        <View style={styles.monthRow}>
          <IconButton icon="chevronLeft" onPress={() => setMonth((m) => shiftMonth(m, -1))} accessibilityLabel="上个月" />
          <Text variant="heading">
            {month.year}年{month.month}月
          </Text>
          <IconButton
            icon="chevronRight"
            onPress={() => canGoNext && setMonth((m) => shiftMonth(m, 1))}
            disabled={!canGoNext}
            accessibilityLabel="下个月"
          />
        </View>

        {/* 星期表头 */}
        <View style={styles.weekHeader}>
          {WEEK_HEADER.map((w) => (
            <Text key={w} variant="caption" tone="inkTertiary" align="center" style={styles.flex}>
              {w}
            </Text>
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
                  onPress={() => setSelected(dateStr)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={`${dateStr}${latest?.mood != null ? `，${MOOD_LABELS[latest.mood]}` : ''}`}
                  style={({ pressed }) => [
                    styles.cell,
                    styles.dayCell,
                    bg != null && { backgroundColor: bg },
                    isToday && styles.todayCell,
                    isSelected && styles.selectedCell,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text variant="body" tone="ink" style={isSelected && styles.selectedDayText}>
                    {Number(dateStr.slice(8))}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}

        {/* 图例：表情代替文字，点击有说明 */}
        <View style={styles.legend}>
          {[1, 2, 3, 4, 5].map((level) => (
            <Pressable
              key={level}
              onPress={() => toast.show(MOOD_LABELS[level] ?? '')}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel={MOOD_LABELS[level] ?? ''}
            >
              <MoodFace level={level} size={28} />
            </Pressable>
          ))}
        </View>
      </Surface>

      {/* 选中日期的记录 */}
      <SectionHeader title={`${Number(selected.slice(5, 7))} 月 ${Number(selected.slice(8))} 日`} />
      <Surface padding="none">
        {selectedEntries.length === 0 ? (
          <Text variant="body" tone="inkSecondary" style={styles.emptyText}>
            这天没有记录
          </Text>
        ) : (
          selectedEntries.map((e, i) => {
            const t = new Date(e.createdAt);
            const hm = `${t.getHours().toString().padStart(2, '0')}:${t.getMinutes().toString().padStart(2, '0')}`;
            return (
              <EntryRow
                key={e.id}
                color={e.mood != null ? MOOD_COLORS[e.mood] : null}
                primary={`${hm} · ${e.mood != null ? MOOD_LABELS[e.mood] : '未选情绪'}`}
                secondary={e.diaryText || undefined}
                divider={i < selectedEntries.length - 1}
                onPress={() => router.push({ pathname: '/entry/[id]', params: { id: e.id } })}
              />
            );
          })
        )}
      </Surface>

      <Button
        label={selectedEntries.length === 0 ? '补录这一天' : '再补录一条'}
        variant="secondary"
        onPress={() => router.push({ pathname: '/entry/edit', params: { date: selected } })}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  weekHeader: { flexDirection: 'row', marginTop: spacing.xs },
  weekRow: { flexDirection: 'row' },
  flex: { flex: 1 },
  cell: { flex: 1, aspectRatio: 1, margin: 2 },
  dayCell: { borderRadius: radius.sm, backgroundColor: colors.surfaceSunken, alignItems: 'center', justifyContent: 'center' },
  todayCell: { borderWidth: 1.5, borderColor: colors.accent },
  selectedCell: { borderWidth: 2, borderColor: colors.ink },
  selectedDayText: { fontWeight: '700' },
  pressed: { opacity: 0.75 },
  legend: { flexDirection: 'row', justifyContent: 'center', gap: spacing.lg, marginTop: spacing.sm },
  emptyText: { padding: spacing.lg },
});
