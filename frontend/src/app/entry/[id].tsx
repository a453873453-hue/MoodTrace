import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useApp } from '@/data/AppContext';
import { Card, SectionTitle } from '@/components/Card';
import { colors, ENERGY_LABELS, MOOD_COLORS, MOOD_LABELS, radius, SLEEP_QUALITY_LABELS } from '@/theme';
import { formatCNDate, formatMinutes, formatTimeHM } from '@/utils/date';

function Row({ label, value }: { label: string; value: string | null }) {
  if (value == null) return null;
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

export default function EntryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { entries, deleteEntry } = useApp();
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);

  const entry = entries.find((e) => e.id === id) ?? null;

  if (!entry) {
    return (
      <View style={styles.missing}>
        <Text style={styles.missingText}>记录不存在或已被删除。</Text>
      </View>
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

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card>
        <SectionTitle title={formatCNDate(entry.date)} hint={`记录于 ${createdText}`} />
        {entry.mood != null && (
          <View style={[styles.moodBanner, { backgroundColor: MOOD_COLORS[entry.mood] ?? colors.border }]}>
            <Text style={styles.moodBannerText}>{MOOD_LABELS[entry.mood]}</Text>
          </View>
        )}
        <View style={{ gap: 2, marginTop: entry.mood != null ? 14 : 0 }}>
          <Row label="精力" value={entry.energy != null ? ENERGY_LABELS[entry.energy] : null} />
          <Row
            label="睡眠"
            value={
              entry.sleepStart != null || entry.sleepEnd != null
                ? `${formatTimeHM(entry.sleepStart) ?? '?'} 入睡 · ${formatTimeHM(entry.sleepEnd) ?? '?'} 起床`
                : null
            }
          />
          <Row label="睡眠时长" value={formatMinutes(entry.sleepDuration)} />
          <Row label="睡眠质量" value={entry.sleepQuality != null ? SLEEP_QUALITY_LABELS[entry.sleepQuality] : null} />
          <Row label="夜间醒来" value={entry.nightAwakening == null ? null : entry.nightAwakening ? '是' : '否'} />
        </View>
      </Card>

      {entry.diaryText ? (
        <Card>
          <SectionTitle title="日记" />
          <Text style={styles.bodyText}>{entry.diaryText}</Text>
        </Card>
      ) : null}

      {entry.notes ? (
        <Card>
          <SectionTitle title="补充备注" />
          <Text style={styles.bodyText}>{entry.notes}</Text>
        </Card>
      ) : null}

      <Pressable
        style={styles.editButton}
        onPress={() => router.push({ pathname: '/entry/edit', params: { id: entry.id } })}
        accessibilityRole="button"
      >
        <Text style={styles.editButtonText}>修改记录</Text>
      </Pressable>

      <Pressable
        style={[styles.deleteButton, confirming && styles.deleteButtonConfirming]}
        onPress={doDelete}
        accessibilityRole="button"
      >
        <Text style={[styles.deleteButtonText, confirming && styles.deleteButtonTextConfirming]}>
          {confirming ? '再次点击确认删除' : '删除记录'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 16, paddingBottom: 48 },
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  missingText: { fontSize: 15, color: colors.subtext },
  moodBanner: { borderRadius: radius.small, paddingVertical: 14, alignItems: 'center' },
  moodBannerText: { fontSize: 17, fontWeight: '700', color: colors.text },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  rowLabel: { fontSize: 14, color: colors.subtext },
  rowValue: { fontSize: 14, color: colors.text, fontWeight: '500', flexShrink: 1, textAlign: 'right' },
  bodyText: { fontSize: 15, color: colors.text, lineHeight: 24 },
  editButton: {
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: radius.card,
    paddingVertical: 15,
    alignItems: 'center',
  },
  editButtonText: { color: colors.primary, fontSize: 16, fontWeight: '600' },
  deleteButton: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    paddingVertical: 15,
    alignItems: 'center',
  },
  deleteButtonConfirming: { backgroundColor: colors.dangerSoft, borderColor: colors.danger },
  deleteButtonText: { color: colors.subtext, fontSize: 15 },
  deleteButtonTextConfirming: { color: colors.danger, fontWeight: '600' },
});
