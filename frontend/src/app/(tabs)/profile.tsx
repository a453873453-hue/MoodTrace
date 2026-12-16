import React, { useState } from 'react';
import { Platform, Share, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '@/data/AppContext';
import { useSession } from '@/data/session';
import {
  Avatar, Button, ListRow, Screen, spacing, Surface, Text, TextField, TopBar,
} from '@/design-system';

function CardHeader({ title }: { title: string }) {
  return (
    <View style={styles.cardHeader}>
      <Text variant="heading">{title}</Text>
    </View>
  );
}

export default function ProfileScreen() {
  const { profile, entries, dataSource, setNickname, deleteAllEntries } = useApp();
  const { email, signOut } = useSession();
  const router = useRouter();
  const [nickname, setNicknameLocal] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [confirmingSignOut, setConfirmingSignOut] = useState(false);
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

  const doSignOut = async () => {
    if (!confirmingSignOut) {
      setConfirmingSignOut(true);
      return;
    }
    await signOut();
    router.replace('/login');
  };

  return (
    <Screen bottomInset={120}>
      <TopBar title="我的" />

      {/* 个人信息 */}
      <Surface>
        <View style={styles.profileHeader}>
          <Avatar name={profile.nickname || email || undefined} size={56} />
          <View style={styles.profileText}>
            <Text variant="heading">{profile.nickname || '未设置昵称'}</Text>
            <Text variant="caption" tone="inkSecondary">
              {email ?? '未登录'}
            </Text>
          </View>
        </View>
      </Surface>

      <Surface padding="none">
        <CardHeader title="个人信息" />
        {nickname == null ? (
          <ListRow
            title="昵称"
            value={profile.nickname || '点击设置昵称'}
            chevron
            onPress={() => setNicknameLocal(profile.nickname)}
          />
        ) : (
          <View style={styles.editBox}>
            <TextField
              value={nickname}
              onChangeText={setNicknameLocal}
              placeholder="输入昵称"
              maxLength={20}
              autoFocus
            />
            <View style={styles.editActions}>
              <Button label="取消" variant="ghost" size="md" fullWidth={false} onPress={() => setNicknameLocal(null)} />
              <Button label="保存" size="md" fullWidth={false} onPress={() => void saveNickname()} />
            </View>
          </View>
        )}
        <ListRow
          title="邮箱"
          value={email ?? '未登录'}
          chevron={!email}
          divider={false}
          onPress={email ? undefined : () => router.push('/login')}
        />
      </Surface>

      {/* 数据管理 */}
      <Surface padding="none">
        <CardHeader title="数据管理" />
        <ListRow title="记录总条数" value={String(entries.length)} />
        <ListRow title="记录天数" value={String(recordDays)} />
        <ListRow title="数据源" value={dataSource === 'remote' ? '后端数据库' : '本机存储'} />
        <ListRow title="导出全部记录（JSON）" icon="download" chevron divider={false} onPress={() => void exportData()} />
        {exportHint ? (
          <Text variant="caption" tone="inkSecondary" style={styles.hint}>
            {exportHint}
          </Text>
        ) : null}
        <View style={styles.cardFooter}>
          <Button
            label={confirmingDelete ? '再次点击确认删除全部数据' : '删除全部数据'}
            variant="danger"
            onPress={() => void doDeleteAll()}
          />
        </View>
      </Surface>

      {/* 隐私与协议 */}
      <Surface padding="none">
        <CardHeader title="隐私与协议" />
        <ListRow title="隐私政策" icon="shield" chevron onPress={() => router.push('/legal/privacy')} />
        <ListRow title="用户协议" icon="fileText" chevron onPress={() => router.push('/legal/terms')} />
        {email ? (
          <ListRow
            title={confirmingSignOut ? '再次点击确认退出' : '退出登录'}
            icon="logOut"
            danger
            divider={false}
            onPress={() => void doSignOut()}
          />
        ) : null}
      </Surface>

      {/* 隐私说明 */}
      <Surface style={{ gap: spacing.xs }}>
        <Text variant="heading">隐私说明</Text>
        <Text variant="body" tone="inkSecondary">
          你的全部记录保存在云端数据库，仅你本人可访问，不会分享给任何第三方。你可以随时导出或删除自己的全部数据。
        </Text>
      </Surface>

      {/* 关于 */}
      <Surface padding="none">
        <CardHeader title="关于 MoodTrace" />
        <Text variant="body" tone="inkSecondary" style={styles.aboutText}>
          MoodTrace 是一款个人状态记录工具，帮助你持续记录情绪、睡眠与精力，为复诊沟通提供参考。{'\n\n'}
          本应用不提供医学诊断或治疗建议；如需帮助，请咨询专业医疗人员。{'\n\n'}版本 V1.0（前端预览版）
        </Text>
        <ListRow title="设计系统预览" icon="palette" chevron divider={false} onPress={() => router.push('/styleguide')} />
      </Surface>
    </Screen>
  );
}

const styles = StyleSheet.create({
  cardHeader: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.xs },
  cardFooter: { padding: spacing.lg, paddingTop: spacing.sm },
  profileHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  profileText: { flex: 1, gap: 2 },
  editBox: { gap: spacing.sm, paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  editActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.xs },
  hint: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xs },
  aboutText: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
});
