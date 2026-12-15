import React, { useEffect, useMemo, useState } from 'react';
import { Linking, Modal, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useApp } from '@/data/AppContext';
import type { Medication, MedicationInput, ReminderInput } from '@/data/types';
import { Card, SectionTitle } from '@/components/Card';
import { TimeField } from '@/components/TimeField';
import { colors, radius } from '@/theme';
import { todayString } from '@/utils/date';
import { hasNotificationPermission, requestNotificationPermission } from '@/notifications/medicationReminders';

/** 预置药品色板（与情绪色系同风格） */
const MED_COLORS = ['#5C6B8A', '#7FA8C9', '#A8D5BA', '#F2E2A0', '#E8A87C', '#C9A0C3'];

/** 场景标签预设 */
const SCENE_PRESETS = ['早饭后', '午饭后', '晚饭后', '睡前'];

const EMPTY_INPUT: MedicationInput = { name: '', color: MED_COLORS[0], note: '', reminders: [] };

function nowHM(): string {
  const d = new Date();
  const p = (n: number) => (n < 10 ? `0${n}` : `${n}`);
  return `${p(d.getHours())}:${p(d.getMinutes())}`;
}

export default function MedicationsScreen() {
  const { medications, doseLogs, checkinMode, setCheckinMode, takeDose } = useApp();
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
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* 通知权限温和提示（用户定的文案） */}
      {notifGranted === false ? (
        <Pressable style={styles.permissionBanner} onPress={() => void Linking.openSettings()} accessibilityRole="button">
          <Text style={styles.permissionText}>希望得到按时提醒？点击这里跳转设置</Text>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
      ) : null}

      {/* 打卡模式开关 */}
      <Card>
        <View style={styles.switchRow}>
          <View style={{ flex: 1, gap: 4 }}>
            <SectionTitle title="打卡模式" hint="打开后，吃一次药打一次卡；关掉就是纯提醒，不记录" />
            {checkinMode && progress.total > 0 ? (
              <Text style={styles.progressText}>
                今天已完成 {progress.taken}/{progress.total}
              </Text>
            ) : null}
          </View>
          <Switch
            value={checkinMode}
            onValueChange={(v) => {
              void setCheckinMode(v);
              if (v) void requestNotificationPermission().then(setNotifGranted);
            }}
            trackColor={{ true: colors.primary, false: colors.border }}
            thumbColor="#fff"
          />
        </View>
      </Card>

      {/* 药品卡片 */}
      {medications.length === 0 ? (
        <Card>
          <Text style={styles.emptyText}>还没有药品。点下方按钮添加第一种药，设置名字、颜色和提醒时间。</Text>
        </Card>
      ) : (
        medications.map((med) => (
          <MedCard
            key={med.id}
            med={med}
            today={today}
            nowHM={hm}
            checkinMode={checkinMode}
            doseLogs={doseLogs}
            onTake={(reminderId, timeOfDay) => void takeDose(reminderId, today, timeOfDay)}
            onEdit={() => openEdit(med)}
          />
        ))
      )}

      <Pressable style={styles.addButton} onPress={openCreate} accessibilityRole="button">
        <Text style={styles.addButtonText}>＋ 添加药品</Text>
      </Pressable>

      <MedEditor
        key={editorSession}
        visible={editorVisible}
        editing={editing}
        onClose={() => setEditorVisible(false)}
      />
    </ScrollView>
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
    <Card>
      <Pressable style={styles.medHeader} onPress={onEdit} accessibilityRole="button">
        <View style={[styles.colorBar, { backgroundColor: med.color }]} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={styles.medName}>{med.name}</Text>
          {med.note ? <Text style={styles.medNote}>{med.note}</Text> : null}
        </View>
        <Text style={styles.chevron}>›</Text>
      </Pressable>

      {reminders.map((r) => {
        const takenAt = logMap.get(r.id);
        const past = r.timeOfDay <= nowHM;
        return (
          <View key={r.id} style={styles.reminderRow}>
            <Text style={[styles.reminderTime, takenAt ? styles.takenText : past && checkinMode ? styles.missedText : null]}>
              {r.timeOfDay}
              {r.sceneLabel ? ` · ${r.sceneLabel}` : ''}
            </Text>
            {takenAt ? (
              <Text style={styles.takenLabel}>✓ 已服用</Text>
            ) : past && checkinMode ? (
              <Pressable
                style={styles.takeButton}
                onPress={() => onTake(r.id, r.timeOfDay)}
                accessibilityRole="button"
              >
                <Text style={styles.takeButtonText}>漏服 · 补打卡</Text>
              </Pressable>
            ) : checkinMode ? (
              <Pressable
                style={[styles.takeButton, styles.takeButtonPrimary]}
                onPress={() => onTake(r.id, r.timeOfDay)}
                accessibilityRole="button"
              >
                <Text style={[styles.takeButtonText, styles.takeButtonPrimaryText]}>已服用</Text>
              </Pressable>
            ) : (
              <Text style={styles.upcomingDot}>⚪ 未到时间</Text>
            )}
          </View>
        );
      })}
    </Card>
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
      else await createMedication(input);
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
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.editorBackdrop}>
        <View style={styles.editorSheet}>
          <ScrollView contentContainerStyle={{ gap: 16 }}>
            <Text style={styles.editorTitle}>{editing ? '编辑药品' : '添加药品'}</Text>

            <View style={{ gap: 8 }}>
              <Text style={styles.fieldLabel}>药名</Text>
              <TextInput
                style={styles.input}
                value={input.name}
                onChangeText={(v) => setInput((p) => ({ ...p, name: v }))}
                placeholder="例如：维生素 D"
                placeholderTextColor={colors.subtext}
                maxLength={50}
              />
            </View>

            <View style={{ gap: 8 }}>
              <Text style={styles.fieldLabel}>颜色</Text>
              <View style={styles.colorRow}>
                {MED_COLORS.map((c) => (
                  <Pressable
                    key={c}
                    style={[styles.colorSwatch, { backgroundColor: c }, input.color === c && styles.colorSwatchSelected]}
                    onPress={() => setInput((p) => ({ ...p, color: c }))}
                    accessibilityRole="button"
                    accessibilityLabel={`颜色 ${c}`}
                  />
                ))}
              </View>
            </View>

            <View style={{ gap: 8 }}>
              <Text style={styles.fieldLabel}>剂量备注（选填）</Text>
              <TextInput
                style={styles.input}
                value={input.note}
                onChangeText={(v) => setInput((p) => ({ ...p, note: v }))}
                placeholder="例如：半片"
                placeholderTextColor={colors.subtext}
                maxLength={50}
              />
            </View>

            <View style={{ gap: 8 }}>
              <View style={styles.reminderListHeader}>
                <Text style={styles.fieldLabel}>提醒时间</Text>
                <Pressable
                  onPress={() => setInput((p) => ({ ...p, reminders: [...p.reminders, { timeOfDay: '08:00', sceneLabel: '' }] }))}
                  accessibilityRole="button"
                >
                  <Text style={styles.addReminderText}>＋ 添加</Text>
                </Pressable>
              </View>
              {input.reminders.map((r, idx) => (
                <View key={idx} style={styles.reminderEditRow}>
                  <View style={{ flex: 1 }}>
                    <TimeField
                      label={`提醒 ${idx + 1}`}
                      value={r.timeOfDay}
                      onChange={(v) => v && updateReminder(idx, { timeOfDay: v })}
                    />
                  </View>
                  <Pressable
                    style={styles.removeReminder}
                    onPress={() => setInput((p) => ({ ...p, reminders: p.reminders.filter((_, i) => i !== idx) }))}
                    accessibilityRole="button"
                    accessibilityLabel="删除该提醒"
                  >
                    <Text style={styles.removeReminderText}>✕</Text>
                  </Pressable>
                </View>
              ))}
              <View style={styles.sceneChips}>
                {SCENE_PRESETS.map((s) => (
                  <Pressable
                    key={s}
                    style={[styles.sceneChip, input.reminders.some((r) => r.sceneLabel === s) && styles.sceneChipActive]}
                    onPress={() => {
                      // 给最近一个未设场景标签的提醒打上该场景
                      setInput((p) => {
                        const idx = p.reminders.findIndex((r) => !r.sceneLabel);
                        if (idx < 0) return p;
                        return { ...p, reminders: p.reminders.map((r, i) => (i === idx ? { ...r, sceneLabel: s } : r)) };
                      });
                    }}
                    accessibilityRole="button"
                  >
                    <Text style={[styles.sceneChipText, input.reminders.some((r) => r.sceneLabel === s) && styles.sceneChipActiveText]}>{s}</Text>
                  </Pressable>
                ))}
              </View>
              <Text style={styles.sceneHint}>点场景标签可快速标注到最近一条未标注的提醒</Text>
            </View>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <View style={styles.editorButtons}>
              {editing ? (
                <Pressable onPress={() => void doDelete()} accessibilityRole="button">
                  <Text style={[styles.deleteLink, confirmingDelete && styles.deleteLinkConfirming]}>
                    {confirmingDelete ? '再次点击确认删除' : '删除药品'}
                  </Text>
                </Pressable>
              ) : (
                <View />
              )}
              <View style={{ flexDirection: 'row', gap: 16, alignItems: 'center' }}>
                <Pressable onPress={onClose} accessibilityRole="button">
                  <Text style={styles.cancelText}>取消</Text>
                </Pressable>
                <Pressable style={styles.saveButton} onPress={() => void save()} accessibilityRole="button">
                  <Text style={styles.saveButtonText}>保存</Text>
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 16, paddingBottom: 40 },
  permissionBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.card,
    padding: 14,
  },
  permissionText: { fontSize: 14, color: colors.primary, fontWeight: '500', flex: 1 },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  progressText: { fontSize: 13, color: colors.subtext },
  emptyText: { fontSize: 14, color: colors.subtext, lineHeight: 22 },
  addButton: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radius.small,
    paddingVertical: 14,
    alignItems: 'center',
  },
  addButtonText: { fontSize: 15, color: colors.primary, fontWeight: '600' },
  medHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  colorBar: { width: 6, height: 40, borderRadius: 3 },
  medName: { fontSize: 16, fontWeight: '600', color: colors.text },
  medNote: { fontSize: 12, color: colors.subtext },
  reminderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  reminderTime: { fontSize: 15, color: colors.text },
  takenText: { color: colors.subtext },
  missedText: { color: colors.subtext },
  takenLabel: { fontSize: 14, color: colors.primary, fontWeight: '600' },
  upcomingDot: { fontSize: 13, color: colors.subtext },
  takeButton: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.chip,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  takeButtonText: { fontSize: 13, color: colors.subtext },
  takeButtonPrimary: { backgroundColor: colors.primary, borderColor: colors.primary },
  takeButtonPrimaryText: { color: '#fff', fontWeight: '600' },
  chevron: { fontSize: 18, color: colors.subtext },
  editorBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' },
  editorSheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: radius.card,
    borderTopRightRadius: radius.card,
    padding: 20,
    maxHeight: '88%',
  },
  editorTitle: { fontSize: 17, fontWeight: '600', color: colors.text },
  fieldLabel: { fontSize: 14, color: colors.subtext },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.small,
    padding: 12,
    fontSize: 15,
    color: colors.text,
    backgroundColor: colors.card,
  },
  colorRow: { flexDirection: 'row', gap: 12 },
  colorSwatch: { width: 34, height: 34, borderRadius: 17 },
  colorSwatchSelected: { borderWidth: 3, borderColor: colors.text },
  reminderListHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  addReminderText: { fontSize: 14, color: colors.primary, fontWeight: '500' },
  reminderEditRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  removeReminder: { padding: 10, paddingBottom: 14 },
  removeReminderText: { fontSize: 15, color: colors.subtext },
  sceneChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sceneChip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.chip,
    paddingVertical: 6,
    paddingHorizontal: 14,
    backgroundColor: colors.card,
  },
  sceneChipActive: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  sceneChipText: { fontSize: 13, color: colors.subtext },
  sceneChipActiveText: { color: colors.primary, fontWeight: '600' },
  sceneHint: { fontSize: 12, color: colors.subtext },
  errorText: { fontSize: 13, color: colors.danger },
  editorButtons: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  deleteLink: { fontSize: 14, color: colors.danger },
  deleteLinkConfirming: { fontWeight: '600' },
  cancelText: { fontSize: 15, color: colors.subtext, padding: 8 },
  saveButton: { backgroundColor: colors.primary, borderRadius: radius.small, paddingVertical: 10, paddingHorizontal: 24 },
  saveButtonText: { fontSize: 15, color: '#fff', fontWeight: '600' },
});
