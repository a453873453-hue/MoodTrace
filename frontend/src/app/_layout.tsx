import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AppProvider, useApp } from '@/data/AppContext';
import { colors } from '@/theme';

function Splash() {
  return (
    <View style={styles.splash}>
      <Text style={styles.brand}>MoodTrace</Text>
      <Text style={styles.slogan}>记录你的每一天</Text>
      <ActivityIndicator color={colors.primary} style={{ marginTop: 24 }} />
    </View>
  );
}

function RootNavigator() {
  const { ready, profile } = useApp();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    if (!ready) return;
    const inOnboarding = segments[0] === 'onboarding';
    if (!profile.onboarded && !inOnboarding) {
      router.replace('/onboarding');
    }
  }, [ready, profile.onboarded, segments, router]);

  if (!ready) return <Splash />;

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.bg },
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: '600' },
          contentStyle: { backgroundColor: colors.bg },
          headerShadowVisible: false,
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="entry/edit" options={{ title: '记录状态' }} />
        <Stack.Screen name="entry/[id]" options={{ title: '记录详情' }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <AppProvider>
      <RootNavigator />
    </AppProvider>
  );
}

const styles = StyleSheet.create({
  splash: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  brand: { fontSize: 32, fontWeight: '700', color: colors.primary, letterSpacing: 1 },
  slogan: { fontSize: 14, color: colors.subtext, marginTop: 8 },
});
