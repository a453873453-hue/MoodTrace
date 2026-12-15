import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '../theme';

interface Props {
  label: string;
  /** "HH:mm" 或 null */
  value: string | null;
  onChange: (value: string | null) => void;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 12 }, (_, i) => i * 5);

function pad(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

/** 时间选择（跨平台自定义实现：小时 0-23，分钟 5 分钟步进） */
export function TimeField({ label, value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [hour, setHour] = useState(23);
  const [minute, setMinute] = useState(0);

  const openPicker = () => {
    if (value) {
      const [h, m] = value.split(':').map(Number);
      setHour(h);
      setMinute(Math.round(m / 5) * 5 % 60);
    } else {
      setHour(23);
      setMinute(0);
    }
    setOpen(true);
  };

  const confirm = () => {
    onChange(`${pad(hour)}:${pad(minute)}`);
    setOpen(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.controls}>
        <Pressable style={styles.valueButton} onPress={openPicker} accessibilityRole="button">
          <Text style={[styles.valueText, !value && styles.placeholder]}>{value ?? '选择时间'}</Text>
        </Pressable>
        {value != null && (
          <Pressable onPress={() => onChange(null)} accessibilityRole="button" accessibilityLabel="清除">
            <Text style={styles.clear}>清除</Text>
          </Pressable>
        )}
      </View>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>{label}</Text>
            <View style={styles.pickerRow}>
              <ScrollView style={styles.column} showsVerticalScrollIndicator={false}>
                {HOURS.map((h) => (
                  <Pressable
                    key={h}
                    style={[styles.option, h === hour && styles.optionSelected]}
                    onPress={() => setHour(h)}
                  >
                    <Text style={[styles.optionText, h === hour && styles.optionTextSelected]}>{pad(h)} 时</Text>
                  </Pressable>
                ))}
              </ScrollView>
              <ScrollView style={styles.column} showsVerticalScrollIndicator={false}>
                {MINUTES.map((m) => (
                  <Pressable
                    key={m}
                    style={[styles.option, m === minute && styles.optionSelected]}
                    onPress={() => setMinute(m)}
                  >
                    <Text style={[styles.optionText, m === minute && styles.optionTextSelected]}>{pad(m)} 分</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
            <View style={styles.sheetButtons}>
              <Pressable style={styles.cancelButton} onPress={() => setOpen(false)} accessibilityRole="button">
                <Text style={styles.cancelText}>取消</Text>
              </Pressable>
              <Pressable style={styles.confirmButton} onPress={confirm} accessibilityRole="button">
                <Text style={styles.confirmText}>确定</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  label: { fontSize: 14, color: colors.subtext },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  valueButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.small,
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: colors.card,
  },
  valueText: { fontSize: 16, color: colors.text },
  placeholder: { color: colors.subtext },
  clear: { fontSize: 14, color: colors.subtext },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', padding: 32 },
  sheet: { backgroundColor: colors.card, borderRadius: radius.card, padding: 20, maxHeight: 420 },
  sheetTitle: { fontSize: 16, fontWeight: '600', color: colors.text, marginBottom: 12 },
  pickerRow: { flexDirection: 'row', gap: 12, height: 260 },
  column: { flex: 1 },
  option: { paddingVertical: 10, alignItems: 'center', borderRadius: radius.small },
  optionSelected: { backgroundColor: colors.primarySoft },
  optionText: { fontSize: 15, color: colors.subtext },
  optionTextSelected: { color: colors.primary, fontWeight: '600' },
  sheetButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 16 },
  cancelButton: { paddingVertical: 10, paddingHorizontal: 18 },
  cancelText: { fontSize: 15, color: colors.subtext },
  confirmButton: { backgroundColor: colors.primary, borderRadius: radius.small, paddingVertical: 10, paddingHorizontal: 18 },
  confirmText: { fontSize: 15, color: '#fff', fontWeight: '600' },
});
