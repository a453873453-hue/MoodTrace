import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '@/data/AppContext';
import { useSession } from '@/data/session';
import { BrandMark } from '@/components/BrandMark';
import { Button, Screen, Surface, spacing, Text, TextField } from '@/design-system';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CODE_RE = /^\d{6}$/;
const RESEND_SECONDS = 60;

/**
 * 邮箱登录（登录即注册）。
 * 当前为纯前端模拟：验证码不真实发送，任意 6 位数字均可通过。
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

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => setCountdown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const emailValid = EMAIL_RE.test(email.trim());
  const codeValid = CODE_RE.test(code);

  const sendCode = () => {
    if (!emailValid) {
      setError('请输入有效的邮箱地址');
      return;
    }
    setError('');
    setSent(true);
    setCountdown(RESEND_SECONDS);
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
    await signIn(email.trim());
    router.replace(profile.onboarded ? '/' : '/onboarding');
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
            登录即注册，首次登录将自动创建账号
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
            label={countdown > 0 ? `${countdown}s 后重发` : sent ? '重新发送' : '获取验证码'}
            variant="secondary"
            size="md"
            fullWidth={false}
            disabled={countdown > 0}
            onPress={sendCode}
            style={styles.sendButton}
          />
        </View>

        {sent ? (
          <Text variant="caption" tone="inkSecondary">
            验证码已发送。演示环境：任意 6 位数字均可通过。
          </Text>
        ) : null}
        {error ? (
          <Text variant="caption" tone="danger">
            {error}
          </Text>
        ) : null}

        <Button label="登录" onPress={() => void submit()} disabled={!emailValid || !codeValid} />

        <View style={styles.agreement}>
          <Text variant="caption" tone="inkTertiary" align="center">
            登录即表示你已阅读并同意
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
