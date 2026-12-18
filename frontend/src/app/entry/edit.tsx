import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useApp } from '@/data/AppContext';
import { useSession } from '@/data/session';
import { trackEvent } from '@/data/analytics';
import { TimeField } from '@/components/TimeField';
import {
  Button, Chip, IconButton, LevelSelector, Screen, SectionHeader, spacing, Surface, Text, TextField, TopBar,
} from '@/design-system';
import { ENERGY_LABELS, MOOD_COLORS, MOOD_DESCS, MOOD_LABELS, SLEEP_QUALITY_LABELS } from '@/theme';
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
  const { email } = useSession();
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
      setError('先填一项再保存');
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
      trackEvent(email, 'entry_saved', { date });
      router.back();
    } finally {
      setSaving(false);
    }
  };

  const shiftDate = (delta: number) => setDate((d) => addDays(d, delta));

  return (
    <Screen>
      <TopBar title={editing ? '修改记录' : '记录状态'} back={() => router.back()} />

      {/* 日期（支持补录过去日期） */}
      <Surface style={{ gap: spacing.md }}>
        <SectionHeader title="记录日期" hint="可补录过去日期" />
        <View style={styles.dateRow}>
          <IconButton icon="minus" onPress={() => shiftDate(-1)} accessibilityLabel="前一天" />
          <Text variant="bodyStrong">{formatCNDate(date)}</Text>
          <IconButton icon="plus" onPress={() => shiftDate(1)} disabled={date >= todayString()} accessibilityLabel="后一天" />
        </View>
      </Surface>

      {/* 情绪 */}
      <Surface style={{ gap: spacing.md }}>
        <SectionHeader title="今天的情绪" hint="选一项，可留空" />
        <LevelSelector labels={MOOD_LABELS} value={mood} onChange={setMood} dotColors={MOOD_COLORS} />
        {mood != null ? (
          <Text variant="caption" tone="inkSecondary">
            {MOOD_DESCS[mood]}
          </Text>
        ) : null}
      </Surface>

      {/* 睡眠 */}
      <Surface style={{ gap: spacing.md }}>
        <SectionHeader title="睡眠" hint="按起止时间自动计算，可手动调整" />
        <TimeField label="昨晚入睡时间" value={sleepStart} onChange={(v) => { setSleepStart(v); setDurationTouched(false); }} />
        <TimeField label="今日起床时间" value={sleepEnd} onChange={(v) => { setSleepEnd(v); setDurationTouched(false); }} />

        <View style={styles.field}>
          <Text variant="caption" tone="inkSecondary">
            睡眠时长
          </Text>
          <View style={styles.durationControls}>
            <IconButton icon="minus" onPress={() => adjustDuration(-15)} accessibilityLabel="减少15分钟" />
            <Text variant="bodyStrong">{formatMinutes(sleepDuration) ?? '未填写'}</Text>
            <IconButton icon="plus" onPress={() => adjustDuration(15)} accessibilityLabel="增加15分钟" />
          </View>
        </View>

        <View style={styles.field}>
          <Text variant="caption" tone="inkSecondary">
            睡眠质量
          </Text>
          <LevelSelector labels={SLEEP_QUALITY_LABELS} value={sleepQuality} onChange={setSleepQuality} />
        </View>

        <View style={styles.awakenRow}>
          <Text variant="caption" tone="inkSecondary">
            夜间是否醒来
          </Text>
          <View style={styles.awakenChips}>
            {[true, false].map((v) => (
              <Chip
                key={String(v)}
                label={v ? '是' : '否'}
                selected={nightAwakening === v}
                onPress={() => setNightAwakening(nightAwakening === v ? null : v)}
              />
            ))}
          </View>
        </View>
      </Surface>

      {/* 精力 */}
      <Surface style={{ gap: spacing.md }}>
        <SectionHeader title="今天的精力" hint="可留空" />
        <LevelSelector labels={ENERGY_LABELS} value={energy} onChange={setEnergy} />
      </Surface>

      {/* 日记与备注 */}
      <Surface style={{ gap: spacing.md }}>
        <SectionHeader title="日记" />
        <TextField
          multiline
          value={diaryText}
          onChangeText={setDiaryText}
          placeholder="写点什么，也可以什么都不写"
        />
        <SectionHeader title="补充备注" />
        <TextField value={notes} onChangeText={setNotes} placeholder="饮食、运动、特殊情况…" />
      </Surface>

      {error ? (
        <Text variant="caption" tone="danger" align="center">
          {error}
        </Text>
      ) : null}

      <Button label={saving ? '保存中…' : '保存'} onPress={() => void save()} loading={saving} disabled={!hasContent} />
      <Text variant="caption" tone="inkTertiary" align="center">
        至少填写一项即可保存
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  dateRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  field: { gap: spacing.xs },
  durationControls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  awakenRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  awakenChips: { flexDirection: 'row', gap: spacing.xs },
});
