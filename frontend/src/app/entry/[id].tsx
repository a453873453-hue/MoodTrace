import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useApp } from '@/data/AppContext';
import { Button, EmptyState, ListRow, radius, Screen, SectionHeader, spacing, Surface, Text, TopBar } from '@/design-system';
import { ENERGY_LABELS, MOOD_COLORS, MOOD_LABELS, SLEEP_QUALITY_LABELS } from '@/theme';
import { formatCNDate, formatMinutes, formatTimeHM } from '@/utils/date';

export default function EntryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { entries, deleteEntry } = useApp();
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);

  const entry = entries.find((e) => e.id === id) ?? null;

  if (!entry) {
    return (
      <Screen>
        <TopBar title="记录详情" back={() => router.back()} />
        <Surface>
          <EmptyState icon="info" title="记录不存在或已被删除。" />
        </Surface>
      </Screen>
    );
  }

  const createdAt = new Date(entry.createdAt);
  const createdText = `${formatCNDate(entry.date)} ${createdAt.getHours().toString().padStart(2, '0')}:${createdAt.getMinutes().toString().padStart(2, '0')}`;

  const doDelete = async () => {
    if (!confirming) {
      setConfirming(true);
      return;
    }
    await deleteEntry(entry.id);
    router.back();
  };

  const allRows: { label: string; value: string | null }[] = [
    { label: '精力', value: entry.energy != null ? ENERGY_LABELS[entry.energy] : null },
    {
      label: '睡眠',
      value:
        entry.sleepStart != null || entry.sleepEnd != null
          ? `${formatTimeHM(entry.sleepStart) ?? '?'} 入睡 · ${formatTimeHM(entry.sleepEnd) ?? '?'} 起床`
          : null,
    },
    { label: '睡眠时长', value: formatMinutes(entry.sleepDuration) },
    { label: '睡眠质量', value: entry.sleepQuality != null ? SLEEP_QUALITY_LABELS[entry.sleepQuality] : null },
    { label: '夜间醒来', value: entry.nightAwakening == null ? null : entry.nightAwakening ? '是' : '否' },
  ];
  const rows = allRows.filter((r): r is { label: string; value: string } => r.value != null);

  return (
    <Screen>
      <TopBar title="记录详情" back={() => router.back()} />

      <Surface padding="none">
        <View style={styles.cardHeader}>
          <SectionHeader title={formatCNDate(entry.date)} hint={`记录于 ${createdText}`} />
        </View>
        {entry.mood != null ? (
          <View style={styles.bannerWrap}>
            <View style={[styles.moodBanner, { backgroundColor: MOOD_COLORS[entry.mood] ?? undefined }]}>
              <Text variant="heading">{MOOD_LABELS[entry.mood] ?? ''}</Text>
            </View>
          </View>
        ) : null}
        {rows.map((r, i) => (
          <ListRow key={r.label} title={r.label} value={r.value} divider={i < rows.length - 1} />
        ))}
      </Surface>

      {entry.diaryText ? (
        <Surface style={{ gap: spacing.xs }}>
          <Text variant="heading">日记</Text>
          <Text variant="body">{entry.diaryText}</Text>
        </Surface>
      ) : null}

      {entry.notes ? (
        <Surface style={{ gap: spacing.xs }}>
          <Text variant="heading">补充备注</Text>
          <Text variant="body">{entry.notes}</Text>
        </Surface>
      ) : null}

      <Button label="修改记录" variant="secondary" onPress={() => router.push({ pathname: '/entry/edit', params: { id: entry.id } })} />
      <Button label={confirming ? '再次点击确认删除' : '删除记录'} variant="danger" onPress={() => void doDelete()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  cardHeader: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.sm },
  bannerWrap: { paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  moodBanner: { borderRadius: radius.md, paddingVertical: spacing.lg, alignItems: 'center' },
});
