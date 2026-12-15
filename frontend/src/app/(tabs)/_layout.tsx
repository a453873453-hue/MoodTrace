import React, { useEffect } from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import { colors } from '@/theme';
import { useApp } from '@/data/AppContext';
import { syncMedicationReminders } from '@/notifications/medicationReminders';

const TAB_ICONS: Record<string, { active: keyof typeof Ionicons.glyphMap; inactive: keyof typeof Ionicons.glyphMap }> = {
  index: { active: 'home', inactive: 'home-outline' },
  calendar: { active: 'calendar', inactive: 'calendar-outline' },
  medications: { active: 'medkit', inactive: 'medkit-outline' },
  stats: { active: 'stats-chart', inactive: 'stats-chart-outline' },
  profile: { active: 'person', inactive: 'person-outline' },
};

/** 药品数据变化（启动加载完成、增删改）后全量重建提醒调度 */
function useMedicationReminderSync() {
  const { ready, medications } = useApp();
  useEffect(() => {
    if (!ready) return;
    void syncMedicationReminders(medications);
  }, [ready, medications]);
}

/** 点击用药通知 → 跳转用药 Tab */
function useNotificationDeepLink() {
  useEffect(() => {
    const redirect = (notification: Notifications.Notification) => {
      const data = notification.request.content.data;
      if (data && data.type === 'medication') {
        // TODO: 跳到用药页后可按 medicationId 高亮对应卡片
      }
    };
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      redirect(response.notification);
    });
    return () => sub.remove();
  }, []);
}

export default function TabsLayout() {
  useMedicationReminderSync();
  useNotificationDeepLink();

  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: '600' },
        headerShadowVisible: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.subtext,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
        tabBarIcon: ({ focused, color, size }) => {
          const icons = TAB_ICONS[route.name] ?? TAB_ICONS.index;
          return <Ionicons name={focused ? icons.active : icons.inactive} size={size} color={color as string} />;
        },
      })}
    >
      <Tabs.Screen name="index" options={{ title: '今日' }} />
      <Tabs.Screen name="calendar" options={{ title: '日历' }} />
      <Tabs.Screen name="medications" options={{ title: '用药' }} />
      <Tabs.Screen name="stats" options={{ title: '统计' }} />
      <Tabs.Screen name="profile" options={{ title: '我的' }} />
    </Tabs>
  );
}
