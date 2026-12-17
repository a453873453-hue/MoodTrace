import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '@/data/AppContext';
import { useSession } from '@/data/session';
import { API_BASE } from '@/data/remoteStore';
import { BrandMark } from '@/components/BrandMark';
import { Button, Screen, Surface, spacing, Text, TextField } from '@/design-system';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CODE_RE = /^\d{6}$/;
const RESEND_SECONDS = 60;

/** 从后端限流文案里解析等待秒数，如"发送太频繁，请 42 秒后重试" → 42 */
function parseRetrySeconds(message: string): number {
  const match = /(\d+)\s*秒/.exec(message);
  return match ? Number(match[1]) : 0;
}

/**
 * 邮箱登录（登录即注册）。
 * 验证码由后端经 Resend 真实发送，校验通过后才建立会话。
 */
export default function LoginScreen() {
  const { profile } = useApp();
  const { signIn } = useSession();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => setCountdown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const emailValid = EMAIL_RE.test(email.trim());
  const codeValid = CODE_RE.test(code);

  const sendCode = async () => {
    if (!emailValid || sending) {
      if (!emailValid) setError('请输入有效的邮箱地址');
      return;
    }
    setError('');
    setSending(true);
    try {
      const resp = await fetch(`${API_BASE}/api/auth/send-code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const body = (await resp.json().catch(() => ({}))) as { error?: string };
      if (!resp.ok) {
        const wait = body.error ? parseRetrySeconds(body.error) : 0;
        if (resp.status === 429 && wait > 0) setCountdown(wait);
        setError(body.error ?? '验证码发送失败，请稍后重试');
        return;
      }
      setSent(true);
      setCountdown(RESEND_SECONDS);
    } catch {
      setError('网络异常，请检查网络后重试');
    } finally {
      setSending(false);
    }
  };

  const submit = async () => {
    if (!emailValid) {
      setError('请输入有效的邮箱地址');
      return;
    }
    if (!codeValid) {
      setError('请输入 6 位数字验证码');
      return;
    }
    setError('');
    setVerifying(true);
    try {
      const resp = await fetch(`${API_BASE}/api/auth/verify-code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), code }),
      });
      if (!resp.ok) {
        const body = (await resp.json().catch(() => ({}))) as { error?: string };
        setError(body.error ?? '验证失败，请重试');
        return;
      }
      await signIn(email.trim());
      router.replace(profile.onboarded ? '/' : '/onboarding');
    } catch {
      setError('网络异常，请检查网络后重试');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <Screen center>
      <Surface rounded="xl" padding="xl" style={{ gap: 20 }}>
        <BrandMark size="lg" wave />
        <View style={styles.heading}>
          <Text variant="title" align="center">
            邮箱登录
          </Text>
          <Text variant="body" tone="inkSecondary" align="center">
            登录即注册
          </Text>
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

        <View style={styles.codeRow}>
          <View style={styles.codeField}>
            <TextField
              label="验证码"
              value={code}
              onChangeText={(v) => {
                setCode(v.replace(/\D/g, '').slice(0, 6));
                setError('');
              }}
              placeholder="6 位数字"
              keyboardType="number-pad"
              maxLength={6}
            />
          </View>
          <Button
            label={
              sending
                ? '发送中…'
                : countdown > 0
                  ? `${countdown}s 后重发`
                  : sent
                    ? '重新发送'
                    : '获取验证码'
            }
            variant="secondary"
            size="md"
            fullWidth={false}
            disabled={countdown > 0 || sending}
            onPress={() => void sendCode()}
            style={styles.sendButton}
          />
        </View>

        {sent ? (
          <Text variant="caption" tone="inkSecondary">
            验证码已发送，请查收邮件（5 分钟内有效）
          </Text>
        ) : null}
        {error ? (
          <Text variant="caption" tone="danger">
            {error}
          </Text>
        ) : null}

        <Button
          label={verifying ? '验证中…' : '登录'}
          onPress={() => void submit()}
          disabled={!emailValid || !codeValid || verifying}
        />

        <View style={styles.agreement}>
          <Text variant="caption" tone="inkTertiary" align="center">
            登录即代表同意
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
  agreement: { gap: 2 },
  agreementLinks: { flexDirection: 'row', justifyContent: 'center' },
  codeRow: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm },
  codeField: { flex: 1 },
  sendButton: { marginBottom: 4 },
});
