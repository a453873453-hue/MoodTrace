import React, { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Button, colors, Icon, radius, shadows, spacing, Text } from '@/design-system';

interface Props {
  label: string;
  /** "HH:mm" 或 null */
  value: string | null;
  onChange: (value: string | null) => void;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 12 }, (_, i) => i * 5);

/** 每个选项的固定高度（用于打开时滚动到选中项） */
const ITEM_HEIGHT = 46;

function pad(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

/** 时间选择（跨平台自定义实现：小时 0-23，分钟 5 分钟步进） */
export function TimeField({ label, value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [hour, setHour] = useState(23);
  const [minute, setMinute] = useState(0);
  const hourRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const minuteRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  // 打开时滚动到当前选中的小时 / 分钟
  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      hourRef.current?.scrollTo({ y: hour * ITEM_HEIGHT, animated: false });
      minuteRef.current?.scrollTo({ y: (minute / 5) * ITEM_HEIGHT, animated: false });
    }, 60);
    return () => clearTimeout(timer);
  }, [open, hour, minute]);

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
      <Text variant="caption" tone="inkSecondary">
        {label}
      </Text>
      <View style={styles.controls}>
        <Pressable
          onPress={openPicker}
          accessibilityRole="button"
          accessibilityLabel={`${label}：${value ?? '未选择'}`}
          style={({ pressed }) => [styles.valueButton, pressed && styles.pressed]}
        >
          <Text variant="body" tone={value ? 'ink' : 'inkTertiary'}>
            {value ?? '选择时间'}
          </Text>
          <Icon name="clock" size={18} tone="inkTertiary" />
        </Pressable>
        {value != null ? (
          <Pressable onPress={() => onChange(null)} accessibilityRole="button" accessibilityLabel="清除" hitSlop={8}>
            <Text variant="caption" tone="inkTertiary">
              清除
            </Text>
          </Pressable>
        ) : null}
      </View>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.backdrop}>
          <View style={styles.sheet} accessibilityViewIsModal>
            <Text variant="heading">{label}</Text>
            <View style={styles.pickerRow}>
              <ScrollView ref={hourRef} style={styles.column} showsVerticalScrollIndicator={false}>
                {HOURS.map((h) => (
                  <Pressable
                    key={h}
                    onPress={() => setHour(h)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: h === hour }}
                    style={[styles.option, h === hour && styles.optionSelected]}
                  >
                    <Text variant="body" tone={h === hour ? 'accentDeep' : 'inkSecondary'}>
                      {pad(h)} 时
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
              <ScrollView ref={minuteRef} style={styles.column} showsVerticalScrollIndicator={false}>
                {MINUTES.map((m) => (
                  <Pressable
                    key={m}
                    onPress={() => setMinute(m)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: m === minute }}
                    style={[styles.option, m === minute && styles.optionSelected]}
                  >
                    <Text variant="body" tone={m === minute ? 'accentDeep' : 'inkSecondary'}>
                      {pad(m)} 分
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
            <View style={styles.sheetButtons}>
              <Button label="取消" variant="secondary" size="md" fullWidth={false} onPress={() => setOpen(false)} />
              <Button label="确定" size="md" fullWidth={false} onPress={confirm} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.xs },
  controls: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  valueButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 52,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
  },
  pressed: { opacity: 0.8 },
  backdrop: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'center', padding: spacing.xl },
  sheet: {
    gap: spacing.md,
    padding: spacing.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    ...shadows.floating,
  },
  pickerRow: { flexDirection: 'row', gap: spacing.sm, height: 240 },
  column: { flex: 1 },
  option: { height: ITEM_HEIGHT, justifyContent: 'center', alignItems: 'center', borderRadius: radius.sm },
  optionSelected: { backgroundColor: colors.accentSoft },
  sheetButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm },
});
