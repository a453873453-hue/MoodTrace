import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useApp } from '@/data/AppContext';
import { Button, EmptyState, IconBadge, ListRow, MoodFace, MoonPhase, radius, Screen, SectionHeader, spacing, Surface, Text, TopBar } from '@/design-system';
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
          <EmptyState icon="info" title="记录不存在或已被删除" />
        </Surface>
      </Screen>
    );
  }

  const createdAt = new Date(entry.createdAt);
  const createdText = `${createdAt.getHours().toString().padStart(2, '0')}:${createdAt.getMinutes().toString().padStart(2, '0')}`;

  const doDelete = async () => {
    if (!confirming) {
      setConfirming(true);
      return;
    }
    await deleteEntry(entry.id);
    router.back();
  };

  // 每项用图标表示指标，右侧只留值
  const rows: { key: string; leading: React.ReactNode; value: string }[] = [];
  if (entry.energy != null) {
    rows.push({ key: 'energy', leading: <IconBadge icon="zap" tone="inset" shape="square" size={38} />, value: ENERGY_LABELS[entry.energy] ?? '' });
  }
  if (entry.sleepStart != null || entry.sleepEnd != null) {
    rows.push({
      key: 'sleep',
      leading: <IconBadge icon="moon" tone="inset" shape="square" size={38} />,
      value: `${formatTimeHM(entry.sleepStart) ?? '?'} 入睡 · ${formatTimeHM(entry.sleepEnd) ?? '?'} 起床`,
    });
  }
  if (entry.sleepDuration != null) {
    rows.push({ key: 'duration', leading: <IconBadge icon="clock" tone="inset" shape="square" size={38} />, value: formatMinutes(entry.sleepDuration) ?? '' });
  }
  if (entry.sleepQuality != null) {
    rows.push({
      key: 'quality',
      leading: (
        <View style={styles.glyphBadge}>
          <MoonPhase level={entry.sleepQuality} size={22} />
        </View>
      ),
      value: SLEEP_QUALITY_LABELS[entry.sleepQuality] ?? '',
    });
  }
  if (entry.nightAwakening != null) {
    rows.push({
      key: 'awakening',
      leading: <IconBadge icon="eye" tone="inset" shape="square" size={38} />,
      value: entry.nightAwakening ? '夜里醒来过' : '夜里没醒',
    });
  }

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
              <MoodFace level={entry.mood} size={30} />
              <Text variant="heading">{MOOD_LABELS[entry.mood] ?? ''}</Text>
            </View>
          </View>
        ) : null}
        {rows.map((r, i) => (
          <ListRow key={r.key} leading={r.leading} title={r.value} divider={i < rows.length - 1} />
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
          <Text variant="heading">备注</Text>
          <Text variant="body">{entry.notes}</Text>
        </Surface>
      ) : null}

      <Button label="修改" variant="secondary" onPress={() => router.push({ pathname: '/entry/edit', params: { id: entry.id } })} />
      <Button label={confirming ? '再点一次确认删除' : '删除记录'} variant="danger" onPress={() => void doDelete()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  cardHeader: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.sm },
  bannerWrap: { paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  moodBanner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, borderRadius: radius.md, paddingVertical: spacing.lg },
  glyphBadge: {
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    backgroundColor: '#EFEEEB',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
