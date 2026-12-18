import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '@/data/AppContext';
import { useSession } from '@/data/session';
import { API_BASE } from '@/data/remoteStore';
import { trackAppOpen } from '@/data/analytics';
import { BrandMark } from '@/components/BrandMark';
import { Button, Screen, Surface, spacing, Text, TextField } from '@/design-system';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 8;

/**
 * 邮箱账号：注册（邮箱 + 两遍密码）/ 登录（邮箱 + 密码）。
 * 注册成功后自动建立会话进入 App。
 */
export default function LoginScreen() {
  const { profile } = useApp();
  const { signIn } = useSession();
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const emailValid = EMAIL_RE.test(email.trim());
  const passwordOk = password.length >= MIN_PASSWORD;
  const confirmOk = confirm === password && confirm.length > 0;
  const canSubmit = mode === 'login' ? emailValid && password.length > 0 : emailValid && passwordOk && confirmOk;

  const switchMode = (next: 'login' | 'register') => {
    setMode(next);
    setError('');
    setConfirm('');
  };

  const post = async (path: string, payload: Record<string, string>) => {
    const resp = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const body = (await resp.json().catch(() => ({}))) as { error?: string };
    if (!resp.ok) throw new Error(body.error ?? '请求失败，请稍后重试');
  };

  const submit = async () => {
    if (!canSubmit || busy) return;
    setError('');
    setBusy(true);
    try {
      if (mode === 'register') {
        await post('/api/auth/register', { email: email.trim(), password });
      } else {
        await post('/api/auth/login', { email: email.trim(), password });
      }
      await signIn(email.trim());
      trackAppOpen(email.trim());
      router.replace(profile.onboarded ? '/' : '/onboarding');
    } catch (e) {
      setError(e instanceof Error ? e.message : '网络异常，请检查网络后重试');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen center>
      <Surface rounded="xl" padding="xl" style={{ gap: 20 }}>
        <BrandMark size="lg" wave />
        <View style={styles.heading}>
          <Text variant="title" align="center">
            {mode === 'login' ? '邮箱登录' : '注册账号'}
          </Text>
          <Text variant="body" tone="inkSecondary" align="center">
            {mode === 'login' ? '欢迎回来' : '创建你的 MoodTrace 账号'}
          </Text>
        </View>

        <View style={styles.tabs}>
          <Button
            label="登录"
            variant={mode === 'login' ? 'primary' : 'ghost'}
            size="md"
            fullWidth={false}
            onPress={() => switchMode('login')}
            style={styles.tabButton}
          />
          <Button
            label="注册"
            variant={mode === 'register' ? 'primary' : 'ghost'}
            size="md"
            fullWidth={false}
            onPress={() => switchMode('register')}
            style={styles.tabButton}
          />
        </View>

        <TextField
          label="邮箱"
          value={email}
          onChangeText={(v) => {
            setEmail(v);
            setError('');
          }}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="emailAddress"
        />

        <TextField
          label="密码"
          value={password}
          onChangeText={(v) => {
            setPassword(v);
            setError('');
          }}
          placeholder={mode === 'register' ? `至少 ${MIN_PASSWORD} 位` : '输入密码'}
          secureTextEntry
          textContentType={mode === 'register' ? 'newPassword' : 'password'}
        />

        {mode === 'register' ? (
          <TextField
            label="确认密码"
            value={confirm}
            onChangeText={(v) => {
              setConfirm(v);
              setError('');
            }}
            placeholder="再输一遍密码"
            secureTextEntry
            textContentType="newPassword"
          />
        ) : null}

        {mode === 'register' && confirm.length > 0 && !confirmOk ? (
          <Text variant="caption" tone="danger">
            两次输入的密码不一致
          </Text>
        ) : null}
        {error ? (
          <Text variant="caption" tone="danger">
            {error}
          </Text>
        ) : null}

        <Button
          label={busy ? '请稍候…' : mode === 'login' ? '登录' : '注册并登录'}
          onPress={() => void submit()}
          disabled={!canSubmit || busy}
        />

        <View style={styles.agreement}>
          <Text variant="caption" tone="inkTertiary" align="center">
            {mode === 'register' ? '注册即代表同意' : '登录即代表同意'}
          </Text>
          <View style={styles.agreementLinks}>
            <Text variant="caption" tone="accentDeep" onPress={() => router.push('/legal/privacy')}>
              《隐私政策》
            </Text>
            <Text variant="caption" tone="accentDeep" onPress={() => router.push('/legal/terms')}>
              《用户协议》
            </Text>
          </View>
        </View>
      </Surface>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { gap: spacing.xs },
  tabs: { flexDirection: 'row', gap: spacing.sm },
  tabButton: { flex: 1 },
  agreement: { gap: 2 },
  agreementLinks: { flexDirection: 'row', justifyContent: 'center' },
});
