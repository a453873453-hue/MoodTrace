import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AppProvider, useApp } from '@/data/AppContext';
import { SessionProvider, useSession } from '@/data/session';
import { trackAppOpen } from '@/data/analytics';
import { BrandMark } from '@/components/BrandMark';
import { colors, spacing, ToastProvider } from '@/design-system';

function Splash() {
  return (
    <View style={styles.splash}>
      <BrandMark size="lg" />
      <ActivityIndicator color={colors.accent} style={styles.spinner} />
    </View>
  );
}

/**
 * 启动流程（仅对尚未完成引导的新用户生效，老用户不打扰）：
 * 隐私政策弹窗 → 邮箱登录 → 引导页 → 首页
 */
function RootNavigator() {
  const { ready, profile } = useApp();
  const session = useSession();
  const router = useRouter();
  const segments = useSegments();
  const first = segments[0];

  useEffect(() => {
    if (!ready || !session.ready) return;
    // 已登录用户冷启动上报一次
    if (session.email) trackAppOpen(session.email);
    // 协议页与样式指南随时可查看，不参与跳转
    if (first === 'legal' || first === 'styleguide') return;

    if (!profile.onboarded && !session.privacyAccepted) {
      if (first !== 'consent') router.replace('/consent');
      return;
    }
    const needsLogin = !session.email && (!profile.onboarded || session.signedOut);
    if (needsLogin) {
      if (first !== 'login') router.replace('/login');
      return;
    }
    if (!profile.onboarded && first !== 'onboarding') {
      router.replace('/onboarding');
    }
  }, [ready, session.ready, session.privacyAccepted, session.email, session.signedOut, profile.onboarded, first, router]);

  if (!ready || !session.ready) return <Splash />;

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.canvas },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="consent" />
        <Stack.Screen name="login" />
        <Stack.Screen name="legal/privacy" />
        <Stack.Screen name="legal/terms" />
        <Stack.Screen name="styleguide" />
        <Stack.Screen name="entry/edit" />
        <Stack.Screen name="entry/[id]" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <AppProvider>
      <SessionProvider>
        <ToastProvider>
          <RootNavigator />
        </ToastProvider>
      </SessionProvider>
    </AppProvider>
  );
}

const styles = StyleSheet.create({
  splash: { flex: 1, backgroundColor: colors.canvas, alignItems: 'center', justifyContent: 'center' },
  spinner: { marginTop: spacing.xl },
});
