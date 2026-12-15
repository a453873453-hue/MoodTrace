import React, { useState } from 'react';
import { Platform, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { useApp } from '@/data/AppContext';
import { Card, SectionTitle } from '@/components/Card';
import { colors, radius } from '@/theme';

export default function ProfileScreen() {
  const { profile, entries, dataSource, setNickname, deleteAllEntries } = useApp();
  const [nickname, setNicknameLocal] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [exportHint, setExportHint] = useState('');

  const recordDays = new Set(entries.map((e) => e.date)).size;

  const saveNickname = async () => {
    if (nickname != null) {
      await setNickname(nickname.trim());
      setNicknameLocal(null);
    }
  };

  const exportData = async () => {
    const json = JSON.stringify({ exportedAt: new Date().toISOString(), entries }, null, 2);
    if (Platform.OS === 'web') {
      try {
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `moodtrace-export-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
        setExportHint('已导出 JSON 文件。');
      } catch {
        setExportHint('导出失败，请重试。');
      }
    } else {
      try {
        await Share.share({ message: json, title: 'MoodTrace 数据导出' });
      } catch {
        // 用户取消分享
      }
    }
  };

  const doDeleteAll = async () => {
    if (!confirmingDelete) {
      setConfirmingDelete(true);
      return;
    }
    await deleteAllEntries();
    setConfirmingDelete(false);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* 个人信息 */}
      <Card>
        <SectionTitle title="昵称" />
        {nickname == null ? (
          <Pressable style={styles.valueRow} onPress={() => setNicknameLocal(profile.nickname)} accessibilityRole="button">
            <Text style={profile.nickname ? styles.valueText : styles.placeholderText}>
              {profile.nickname || '点击设置昵称'}
            </Text>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        ) : (
          <View style={{ gap: 10 }}>
            <TextInput
              style={styles.input}
              value={nickname}
              onChangeText={setNicknameLocal}
              placeholder="输入昵称"
              placeholderTextColor={colors.subtext}
              maxLength={20}
              autoFocus
            />
            <View style={{ flexDirection: 'row', gap: 10, justifyContent: 'flex-end' }}>
              <Pressable onPress={() => setNicknameLocal(null)} accessibilityRole="button">
                <Text style={styles.cancelText}>取消</Text>
              </Pressable>
              <Pressable onPress={saveNickname} accessibilityRole="button">
                <Text style={styles.saveText}>保存</Text>
              </Pressable>
            </View>
          </View>
        )}
      </Card>

      {/* 数据管理 */}
      <Card>
        <SectionTitle title="数据管理" />
        <View style={styles.valueRow}>
          <Text style={styles.rowLabel}>记录总条数</Text>
          <Text style={styles.valueText}>{entries.length}</Text>
        </View>
        <View style={styles.valueRow}>
          <Text style={styles.rowLabel}>记录天数</Text>
          <Text style={styles.valueText}>{recordDays}</Text>
        </View>
        <View style={styles.valueRow}>
          <Text style={styles.rowLabel}>数据源</Text>
          <Text style={styles.valueText}>{dataSource === 'remote' ? '后端数据库' : '本机存储'}</Text>
        </View>
        <Pressable style={styles.actionRow} onPress={exportData} accessibilityRole="button">
          <Text style={styles.actionText}>导出全部记录（JSON）</Text>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
        {exportHint ? <Text style={styles.hintText}>{exportHint}</Text> : null}
        <Pressable
          style={[styles.deleteButton, confirmingDelete && styles.deleteButtonConfirming]}
          onPress={doDeleteAll}
          accessibilityRole="button"
        >
          <Text style={[styles.deleteText, confirmingDelete && styles.deleteTextConfirming]}>
            {confirmingDelete ? '再次点击确认删除全部数据' : '删除全部数据'}
          </Text>
        </Pressable>
      </Card>

      {/* 隐私与关于 */}
      <Card>
        <SectionTitle title="隐私说明" />
        <Text style={styles.bodyText}>
          你的全部记录保存在云端数据库，仅你本人可访问，不会分享给任何第三方。你可以随时导出或删除自己的全部数据。
        </Text>
      </Card>

      <Card>
        <SectionTitle title="关于 MoodTrace" />
        <Text style={styles.bodyText}>
          MoodTrace 是一款个人状态记录工具，帮助你持续记录情绪、睡眠与精力，为复诊沟通提供参考。{'\n\n'}
          本应用不提供医学诊断或治疗建议；如需帮助，请咨询专业医疗人员。{'\n\n'}版本 V1.0（前端预览版）
        </Text>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 16, paddingBottom: 40 },
  valueRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  actionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  rowLabel: { fontSize: 14, color: colors.subtext },
  valueText: { fontSize: 15, color: colors.text, fontWeight: '500' },
  placeholderText: { fontSize: 15, color: colors.subtext },
  actionText: { fontSize: 15, color: colors.primary, fontWeight: '500' },
  chevron: { fontSize: 18, color: colors.subtext },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.small,
    padding: 12,
    fontSize: 15,
    color: colors.text,
    backgroundColor: colors.card,
  },
  cancelText: { fontSize: 14, color: colors.subtext, padding: 8 },
  saveText: { fontSize: 14, color: colors.primary, fontWeight: '600', padding: 8 },
  hintText: { fontSize: 12, color: colors.subtext, paddingTop: 4 },
  deleteButton: {
    marginTop: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.small,
    paddingVertical: 12,
    alignItems: 'center',
  },
  deleteButtonConfirming: { backgroundColor: colors.dangerSoft, borderColor: colors.danger },
  deleteText: { fontSize: 14, color: colors.subtext },
  deleteTextConfirming: { color: colors.danger, fontWeight: '600' },
  bodyText: { fontSize: 14, color: colors.text, lineHeight: 22 },
});
