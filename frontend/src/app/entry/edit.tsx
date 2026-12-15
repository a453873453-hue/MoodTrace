import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useApp } from '@/data/AppContext';
import { Card, SectionTitle } from '@/components/Card';
import { LevelSelector } from '@/components/LevelSelector';
import { TimeField } from '@/components/TimeField';
import { colors, ENERGY_LABELS, MOOD_COLORS, MOOD_DESCS, MOOD_LABELS, radius, SLEEP_QUALITY_LABELS } from '@/theme';
import { addDays, formatCNDate, formatMinutes, formatTimeHM, parseDate, todayString } from '@/utils/date';
import type { EntryInput } from '@/data/types';

/** 入睡/起床时间 "HH:mm" -> ISO。入睡时间在中午 12 点之后视为前一晚。 */
function hmToISO(dateStr: string, hm: string, kind: 'start' | 'end'): string {
  const [h, m] = hm.split(':').map(Number);
  let d = parseDate(dateStr);
  if (kind === 'start' && h >= 12) {
    d = parseDate(addDays(dateStr, -1));
  }
  d.setHours(h, m, 0, 0);
  return d.toISOString();
}

/** 由起止时间计算分钟数；跨日异常时补 24h */
function calcDuration(startHM: string, endHM: string): number {
  const [sh, sm] = startHM.split(':').map(Number);
  const [eh, em] = endHM.split(':').map(Number);
  let start = sh * 60 + sm;
  const end = eh * 60 + em;
  if (start >= 12 * 60 && end < 12 * 60) start -= 24 * 60; // 前一晚入睡
  let diff = end - start;
  if (diff <= 0) diff += 24 * 60;
  return diff;
}

export default function EntryEditScreen() {
  const params = useLocalSearchParams<{ id?: string; date?: string }>();
  const { entries, createEntry, updateEntry } = useApp();
  const router = useRouter();

  const editing = useMemo(
    () => (params.id ? entries.find((e) => e.id === params.id) ?? null : null),
    [params.id, entries],
  );

  // 编辑模式直接从已加载的记录取初值（数据层在应用启动时已就绪）
  const [date, setDate] = useState(() => editing?.date ?? params.date ?? todayString());
  const [mood, setMood] = useState<number | null>(() => editing?.mood ?? null);
  const [energy, setEnergy] = useState<number | null>(() => editing?.energy ?? null);
  const [sleepStart, setSleepStart] = useState<string | null>(() => formatTimeHM(editing?.sleepStart ?? null)); // HH:mm
  const [sleepEnd, setSleepEnd] = useState<string | null>(() => formatTimeHM(editing?.sleepEnd ?? null));
  const [manualDuration, setManualDuration] = useState<number | null>(() => editing?.sleepDuration ?? null);
  const [durationTouched, setDurationTouched] = useState(() => editing != null);
  const [sleepQuality, setSleepQuality] = useState<number | null>(() => editing?.sleepQuality ?? null);
  const [nightAwakening, setNightAwakening] = useState<boolean | null>(() => editing?.nightAwakening ?? null);
  const [diaryText, setDiaryText] = useState(() => editing?.diaryText ?? '');
  const [notes, setNotes] = useState(() => editing?.notes ?? '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // 睡眠时长：用户手动调整过则用手动值，否则根据起止时间自动计算（不对缺失数据补值）
  const autoDuration = sleepStart != null && sleepEnd != null ? calcDuration(sleepStart, sleepEnd) : null;
  const sleepDuration = durationTouched ? manualDuration : autoDuration;

  const adjustDuration = (delta: number) => {
    const base = sleepDuration ?? 0;
    setDurationTouched(true);
    setManualDuration(Math.max(0, base + delta));
  };

  const hasContent =
    mood != null ||
    energy != null ||
    sleepStart != null ||
    sleepEnd != null ||
    sleepDuration != null ||
    sleepQuality != null ||
    nightAwakening != null ||
    diaryText.trim().length > 0 ||
    notes.trim().length > 0;

  const save = async () => {
    if (!hasContent) {
      setError('请至少填写一项内容再保存。');
      return;
    }
    setSaving(true);
    const input: EntryInput = {
      date,
      mood,
      energy,
      sleepStart: sleepStart ? hmToISO(date, sleepStart, 'start') : null,
      sleepEnd: sleepEnd ? hmToISO(date, sleepEnd, 'end') : null,
      sleepDuration,
      sleepQuality,
      nightAwakening,
      diaryText: diaryText.trim(),
      notes: notes.trim(),
    };
    try {
      if (editing) {
        await updateEntry(editing.id, input);
      } else {
        await createEntry(input);
      }
      router.back();
    } finally {
      setSaving(false);
    }
  };

  const shiftDate = (delta: number) => setDate((d) => addDays(d, delta));

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: editing ? '修改记录' : '记录状态' }} />

      {/* 日期（支持补录过去日期） */}
      <Card>
        <SectionTitle title="记录日期" hint="可以补录过去日期的数据" />
        <View style={styles.dateRow}>
          <Pressable style={styles.dateButton} onPress={() => shiftDate(-1)} accessibilityRole="button" accessibilityLabel="前一天">
            <Text style={styles.dateButtonText}>−</Text>
          </Pressable>
          <Text style={styles.dateText}>{formatCNDate(date)}</Text>
          <Pressable
            style={[styles.dateButton, date >= todayString() && styles.dateButtonDisabled]}
            onPress={() => shiftDate(1)}
            disabled={date >= todayString()}
            accessibilityRole="button"
            accessibilityLabel="后一天"
          >
            <Text style={styles.dateButtonText}>＋</Text>
          </Pressable>
        </View>
      </Card>

      {/* 情绪 */}
      <Card>
        <SectionTitle title="今天的情绪" hint="选择最能代表今天整体感受的一项，可留空" />
        <LevelSelector labels={MOOD_LABELS} value={mood} onChange={setMood} dotColors={MOOD_COLORS} />
        {mood != null && <Text style={styles.moodDesc}>{MOOD_DESCS[mood]}</Text>}
      </Card>

      {/* 睡眠 */}
      <Card>
        <SectionTitle title="睡眠" hint="时长会根据时间自动计算，也可以手动调整" />
        <View style={{ gap: 14 }}>
          <TimeField label="昨晚入睡时间" value={sleepStart} onChange={(v) => { setSleepStart(v); setDurationTouched(false); }} />
          <TimeField label="今日起床时间" value={sleepEnd} onChange={(v) => { setSleepEnd(v); setDurationTouched(false); }} />
          <View style={styles.durationRow}>
            <Text style={styles.durationLabel}>睡眠时长</Text>
            <View style={styles.durationControls}>
              <Pressable style={styles.dateButton} onPress={() => adjustDuration(-15)} accessibilityRole="button" accessibilityLabel="减少15分钟">
                <Text style={styles.dateButtonText}>−</Text>
              </Pressable>
              <Text style={styles.durationValue}>{formatMinutes(sleepDuration) ?? '未填写'}</Text>
              <Pressable style={styles.dateButton} onPress={() => adjustDuration(15)} accessibilityRole="button" accessibilityLabel="增加15分钟">
                <Text style={styles.dateButtonText}>＋</Text>
              </Pressable>
            </View>
          </View>
          <View style={{ gap: 8 }}>
            <Text style={styles.subLabel}>睡眠质量</Text>
            <LevelSelector labels={SLEEP_QUALITY_LABELS} value={sleepQuality} onChange={setSleepQuality} />
          </View>
          <View style={styles.awakenRow}>
            <Text style={styles.subLabel}>夜间是否醒来</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {[true, false].map((v) => (
                <Pressable
                  key={String(v)}
                  style={[styles.awakenChip, nightAwakening === v && styles.awakenChipSelected]}
                  onPress={() => setNightAwakening(nightAwakening === v ? null : v)}
                  accessibilityRole="button"
                >
                  <Text style={[styles.awakenText, nightAwakening === v && styles.awakenTextSelected]}>
                    {v ? '是' : '否'}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      </Card>

      {/* 精力 */}
      <Card>
        <SectionTitle title="今天的精力" hint="精力旺盛不代表病理性状态，可留空" />
        <LevelSelector labels={ENERGY_LABELS} value={energy} onChange={setEnergy} />
      </Card>

      {/* 日记与备注 */}
      <Card>
        <SectionTitle title="日记" />
        <TextInput
          style={[styles.input, styles.textarea]}
          multiline
          value={diaryText}
          onChangeText={setDiaryText}
          placeholder="今天有什么事情值得记录？可以写下你的感受，也可以什么都不写。"
          placeholderTextColor={colors.subtext}
        />
        <SectionTitle title="补充备注" />
        <TextInput
          style={styles.input}
          value={notes}
          onChangeText={setNotes}
          placeholder="选填，例如饮食、运动、特殊情况"
          placeholderTextColor={colors.subtext}
        />
      </Card>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Pressable
        style={[styles.saveButton, (saving || !hasContent) && styles.saveButtonDisabled]}
        onPress={save}
        disabled={saving}
        accessibilityRole="button"
      >
        <Text style={styles.saveButtonText}>{saving ? '保存中…' : '保存'}</Text>
      </Pressable>
      <Text style={styles.saveHint}>情绪、睡眠、精力均可留空，至少填写一项即可保存。</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 16, paddingBottom: 48 },
  dateRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dateButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateButtonDisabled: { opacity: 0.35 },
  dateButtonText: { fontSize: 18, color: colors.primary, fontWeight: '600' },
  dateText: { fontSize: 15, fontWeight: '600', color: colors.text },
  moodDesc: { marginTop: 10, fontSize: 12, color: colors.subtext },
  subLabel: { fontSize: 14, color: colors.subtext },
  durationRow: { gap: 8 },
  durationLabel: { fontSize: 14, color: colors.subtext },
  durationControls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  durationValue: { fontSize: 15, color: colors.text, fontWeight: '600' },
  awakenRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  awakenChip: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: radius.chip,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  awakenChipSelected: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  awakenText: { fontSize: 14, color: colors.subtext },
  awakenTextSelected: { color: colors.primary, fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.small,
    padding: 12,
    fontSize: 15,
    color: colors.text,
    backgroundColor: colors.card,
    marginBottom: 16,
  },
  textarea: { minHeight: 110, textAlignVertical: 'top' },
  error: { color: colors.danger, fontSize: 13, textAlign: 'center' },
  saveButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.card,
    paddingVertical: 16,
    alignItems: 'center',
  },
  saveButtonDisabled: { opacity: 0.5 },
  saveButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  saveHint: { fontSize: 12, color: colors.subtext, textAlign: 'center' },
});
