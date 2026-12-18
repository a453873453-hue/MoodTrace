import React, { useEffect, useMemo, useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { useApp } from '@/data/AppContext';
import { useSession } from '@/data/session';
import { trackEvent } from '@/data/analytics';
import type { Medication, MedicationInput, ReminderInput } from '@/data/types';
import { TimeField } from '@/components/TimeField';
import {
  BottomSheet, Button, Chip, colors, EmptyState, Icon, IconButton, medicationSwatches, Screen, spacing, Surface, Text,
  TextField, Toggle, TopBar,
} from '@/design-system';
import { todayString } from '@/utils/date';
import { hasNotificationPermission, requestNotificationPermission } from '@/notifications/medicationReminders';

/** 场景标签预设 */
const SCENE_PRESETS = ['早饭后', '午饭后', '晚饭后', '睡前'];

const EMPTY_INPUT: MedicationInput = { name: '', color: medicationSwatches[0], note: '', reminders: [] };

function nowHM(): string {
  const d = new Date();
  const p = (n: number) => (n < 10 ? `0${n}` : `${n}`);
  return `${p(d.getHours())}:${p(d.getMinutes())}`;
}

export default function MedicationsScreen() {
  const { medications, doseLogs, checkinMode, setCheckinMode, takeDose } = useApp();
  const { email } = useSession();

  const handleTake = async (reminderId: string, timeOfDay: string) => {
    try {
      await takeDose(reminderId, today, timeOfDay);
      trackEvent(email, 'dose_checked', { date: today });
    } catch {
      // 打卡失败由业务层处理，埋点静默
    }
  };
  const [notifGranted, setNotifGranted] = useState<boolean | null>(null);
  const [editorVisible, setEditorVisible] = useState(false);
  const [editing, setEditing] = useState<Medication | null>(null);
  const [editorSession, setEditorSession] = useState(0);

  useEffect(() => {
    void hasNotificationPermission().then(setNotifGranted);
  }, []);

  const today = todayString();
  const hm = nowHM();

  /** 今日打卡进度：已完成 / 总提醒数 */
  const progress = useMemo(() => {
    const logKeys = new Set(doseLogs.filter((l) => l.scheduledDate === today).map((l) => l.reminderId));
    let total = 0;
    let taken = 0;
    for (const med of medications) {
      for (const r of med.reminders) {
        total += 1;
        if (logKeys.has(r.id)) taken += 1;
      }
    }
    return { total, taken };
  }, [medications, doseLogs, today]);

  const openCreate = () => {
    setEditing(null);
    setEditorSession((s) => s + 1);
    setEditorVisible(true);
  };

  const openEdit = (med: Medication) => {
    setEditing(med);
    setEditorSession((s) => s + 1);
    setEditorVisible(true);
  };

  return (
    <Screen bottomInset={120}>
      <TopBar title="用药" />

      {/* 通知权限温和提示（用户定的文案） */}
      {notifGranted === false ? (
        <Surface variant="accentSoft" padding="md" onPress={() => void Linking.openSettings()} accessibilityLabel="打开系统设置">
          <View style={styles.banner}>
            <Icon name="bell" size={18} tone="accentDeep" />
            <Text variant="body" tone="accentDeep" style={styles.flex}>
              开启通知，按时提醒
            </Text>
            <Icon name="chevronRight" size={18} tone="accentDeep" />
          </View>
        </Surface>
      ) : null}

      {/* 打卡模式开关 */}
      <Surface>
        <View style={styles.switchRow}>
          <View style={styles.switchText}>
            <Text variant="heading">打卡模式</Text>
            <Text variant="caption" tone="inkSecondary">
              吃药时打卡；关闭则只提醒
            </Text>
            {checkinMode && progress.total > 0 ? (
              <Text variant="caption" tone="accentDeep">
                今天已完成 {progress.taken}/{progress.total}
              </Text>
            ) : null}
          </View>
          <Toggle
            value={checkinMode}
            onValueChange={(v) => {
              void setCheckinMode(v);
              if (v) void requestNotificationPermission().then(setNotifGranted);
            }}
          />
        </View>
      </Surface>

      {/* 药品卡片 */}
      {medications.length === 0 ? (
        <Surface>
          <EmptyState icon="pill" title="还没有药品" description="添加第一种药，设置提醒时间" />
        </Surface>
      ) : (
        medications.map((med) => (
          <MedCard
            key={med.id}
            med={med}
            today={today}
            nowHM={hm}
            checkinMode={checkinMode}
            doseLogs={doseLogs}
            onTake={(reminderId, timeOfDay) => void handleTake(reminderId, timeOfDay)}
            onEdit={() => openEdit(med)}
          />
        ))
      )}

      <Button label="添加药品" variant="secondary" icon="plus" onPress={openCreate} />

      <MedEditor
        key={editorSession}
        visible={editorVisible}
        editing={editing}
        onClose={() => setEditorVisible(false)}
      />
    </Screen>
  );
}

// ---------- 药品卡片 ----------

function MedCard({
  med, today, nowHM, checkinMode, doseLogs, onTake, onEdit,
}: {
  med: Medication;
  today: string;
  nowHM: string;
  checkinMode: boolean;
  doseLogs: ReturnType<typeof useApp>['doseLogs'];
  onTake: (reminderId: string, timeOfDay: string) => void;
  onEdit: () => void;
}) {
  const logMap = useMemo(() => {
    const m = new Map<string, number>();
    for (const l of doseLogs) {
      if (l.scheduledDate === today) m.set(l.reminderId, l.takenAt);
    }
    return m;
  }, [doseLogs, today]);

  const reminders = [...med.reminders].sort((a, b) => a.timeOfDay.localeCompare(b.timeOfDay));

  return (
    <Surface padding="none">
      <Pressable
        onPress={onEdit}
        accessibilityRole="button"
        accessibilityLabel={`编辑 ${med.name}`}
        style={({ pressed }) => [styles.medHeader, pressed && styles.pressed]}
      >
        <View style={[styles.colorBar, { backgroundColor: med.color }]} />
        <View style={styles.flex}>
          <Text variant="bodyStrong">{med.name}</Text>
          {med.note ? (
            <Text variant="caption" tone="inkSecondary">
              {med.note}
            </Text>
          ) : null}
        </View>
        <Icon name="chevronRight" size={18} tone="inkTertiary" />
      </Pressable>

      {reminders.map((r, i) => {
        const takenAt = logMap.get(r.id);
        const past = r.timeOfDay <= nowHM;
        return (
          <View key={r.id} style={[styles.reminderRow, i > 0 && styles.reminderDivider]}>
            <Text variant="body" tone={takenAt || (past && checkinMode) ? 'inkSecondary' : 'ink'} style={styles.flex}>
              {r.timeOfDay}
              {r.sceneLabel ? ` · ${r.sceneLabel}` : ''}
            </Text>
            {takenAt ? (
              <View style={styles.taken}>
                <Icon name="check" size={16} tone="positive" />
                <Text variant="bodyStrong" tone="positive">
                  已服用
                </Text>
              </View>
            ) : past && checkinMode ? (
              <Button label="漏服 · 补打卡" variant="secondary" size="md" fullWidth={false} onPress={() => onTake(r.id, r.timeOfDay)} />
            ) : checkinMode ? (
              <Button label="已服用" size="md" fullWidth={false} onPress={() => onTake(r.id, r.timeOfDay)} />
            ) : (
              <Text variant="caption" tone="inkTertiary">
                未到时间
              </Text>
            )}
          </View>
        );
      })}
    </Surface>
  );
}

// ---------- 新建/编辑药品 ----------

function toInput(med: Medication | null): MedicationInput {
  if (!med) return EMPTY_INPUT;
  return {
    name: med.name,
    color: med.color,
    note: med.note,
    reminders: med.reminders.map((r) => ({ timeOfDay: r.timeOfDay, sceneLabel: r.sceneLabel })),
  };
}

function MedEditor({
  visible, editing, onClose,
}: {
  visible: boolean;
  editing: Medication | null;
  onClose: () => void;
}) {
  const { createMedication, updateMedication, deleteMedication } = useApp();
  const { email } = useSession();
  // 父组件用 key 强制重挂载，这里用初始值即可拿到干净的编辑态
  const [input, setInput] = useState<MedicationInput>(() => toInput(editing));
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [error, setError] = useState('');

  const updateReminder = (idx: number, patch: Partial<ReminderInput>) => {
    setInput((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r, i) => (i === idx ? { ...r, ...patch } : r)),
    }));
  };

  const save = async () => {
    if (!input.name.trim()) {
      setError('请填写药名');
      return;
    }
    if (input.reminders.length === 0) {
      setError('至少设置一个提醒时间');
      return;
    }
    try {
      if (editing) await updateMedication(editing.id, input);
      else {
        await createMedication(input);
        trackEvent(email, 'medication_added', { name: input.name.trim() });
      }
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : '保存失败，请重试');
    }
  };

  const doDelete = async () => {
    if (!editing) return;
    if (!confirmingDelete) {
      setConfirmingDelete(true);
      return;
    }
    await deleteMedication(editing.id);
    onClose();
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={editing ? '编辑药品' : '添加药品'}
      footer={
        <View style={styles.editorButtons}>
          {editing ? (
            <Button
              label={confirmingDelete ? '再次点击确认删除' : '删除药品'}
              variant="danger"
              size="md"
              fullWidth={false}
              onPress={() => void doDelete()}
            />
          ) : (
            <View />
          )}
          <View style={styles.editorActions}>
            <Button label="取消" variant="ghost" size="md" fullWidth={false} onPress={onClose} />
            <Button label="保存" size="md" fullWidth={false} onPress={() => void save()} />
          </View>
        </View>
      }
    >
      <TextField
        label="药名"
        value={input.name}
        onChangeText={(v) => setInput((p) => ({ ...p, name: v }))}
        placeholder="例如：维生素 D"
        maxLength={50}
      />

      <View style={styles.field}>
        <Text variant="caption" tone="inkSecondary">
          颜色
        </Text>
        <View style={styles.colorRow}>
          {medicationSwatches.map((c) => {
            const selected = input.color === c;
            return (
              <Pressable
                key={c}
                onPress={() => setInput((p) => ({ ...p, color: c }))}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={`颜色 ${c}`}
                style={[styles.colorSwatch, { backgroundColor: c }, selected && styles.colorSwatchSelected]}
              />
            );
          })}
        </View>
      </View>

      <TextField
        label="剂量备注（选填）"
        value={input.note}
        onChangeText={(v) => setInput((p) => ({ ...p, note: v }))}
        placeholder="例如：半片"
        maxLength={50}
      />

      <View style={styles.field}>
        <View style={styles.reminderListHeader}>
          <Text variant="caption" tone="inkSecondary">
            提醒时间
          </Text>
          <Button
            label="添加"
            variant="ghost"
            size="md"
            icon="plus"
            fullWidth={false}
            onPress={() => setInput((p) => ({ ...p, reminders: [...p.reminders, { timeOfDay: '08:00', sceneLabel: '' }] }))}
          />
        </View>
        {input.reminders.map((r, idx) => (
          <View key={idx} style={styles.reminderEditRow}>
            <View style={styles.flex}>
              <TimeField label={`提醒 ${idx + 1}`} value={r.timeOfDay} onChange={(v) => v && updateReminder(idx, { timeOfDay: v })} />
            </View>
            <IconButton
              icon="trash"
              tone="muted"
              accessibilityLabel="删除该提醒"
              onPress={() => setInput((p) => ({ ...p, reminders: p.reminders.filter((_, i) => i !== idx) }))}
              style={styles.removeReminder}
            />
          </View>
        ))}
        <View style={styles.sceneChips}>
          {SCENE_PRESETS.map((s) => (
            <Chip
              key={s}
              label={s}
              selected={input.reminders.some((r) => r.sceneLabel === s)}
              onPress={() => {
                // 给最近一个未设场景标签的提醒打上该场景
                setInput((p) => {
                  const idx = p.reminders.findIndex((r) => !r.sceneLabel);
                  if (idx < 0) return p;
                  return { ...p, reminders: p.reminders.map((r, i) => (i === idx ? { ...r, sceneLabel: s } : r)) };
                });
              }}
            />
          ))}
        </View>
        <Text variant="caption" tone="inkTertiary">
          点标签，标到最近一条未标注的提醒
        </Text>
      </View>

      {error ? (
        <Text variant="caption" tone="danger">
          {error}
        </Text>
      ) : null}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  banner: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  switchText: { flex: 1, gap: 4 },
  medHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.lg },
  colorBar: { width: 6, height: 40, borderRadius: 3 },
  reminderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    minHeight: 56,
  },
  reminderDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.divider },
  taken: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  field: { gap: spacing.xs },
  colorRow: { flexDirection: 'row', gap: spacing.sm },
  colorSwatch: { width: 36, height: 36, borderRadius: 18, borderWidth: 3, borderColor: 'transparent' },
  colorSwatchSelected: { borderColor: colors.ink },
  reminderListHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  reminderEditRow: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm },
  removeReminder: { marginBottom: 4 },
  sceneChips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  editorButtons: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  editorActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});
