import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';
import type { Medication } from '../data/types';

/**
 * 用药提醒通知调度（expo-notifications，本地计划通知，无服务器）。
 *
 * 平台差异（SDK 54 文档）：
 * - 按"每天 HH:MM"循环的日历触发器只有 iOS 支持；
 *   Android 用一次性 DATE 触发器提前排 N 天，App 启动/药品变更时全量重建。
 * - RECEIVE_BOOT_COMPLETED 由库自动声明，重启后计划通知会恢复。
 * - Android 12+ 精确闹钟需要 SCHEDULE_EXACT_ALARM（app.json 已声明）；
 *   Android 14+ 默认拒绝，可在系统设置开启，未开启时按近似时间送达。
 */

export const MED_CHANNEL_ID = 'medication-reminders';

/** 提前排期的天数（App 在此期间内至少打开一次即可无缝续期） */
const DAYS_AHEAD = 30;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/** Android 通知渠道（Android 13+ 权限弹窗出现的前提是先创建渠道） */
export async function ensureMedChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(MED_CHANNEL_ID, {
    name: '用药提醒',
    importance: AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
  });
}

export async function hasNotificationPermission(): Promise<boolean> {
  const { granted } = await Notifications.getPermissionsAsync();
  return granted;
}

export async function requestNotificationPermission(): Promise<boolean> {
  await ensureMedChannel();
  const { granted } = await Notifications.requestPermissionsAsync();
  return granted;
}

/** 解析 'HH:MM'，生成从今天起未来 DAYS_AHEAD 天的本地触发时刻 */
function upcomingDates(timeOfDay: string): Date[] {
  const [h, m] = timeOfDay.split(':').map(Number);
  const dates: Date[] = [];
  const now = new Date();
  for (let i = 0; i < DAYS_AHEAD; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, h, m, 0, 0);
    if (d.getTime() > now.getTime() + 30_000) dates.push(d);
  }
  return dates;
}

/**
 * 全量重建用药提醒调度：取消本 App 全部计划通知，按当前药品重新排期。
 * 在 App 启动（数据就绪）和药品增删改后调用。
 */
export async function syncMedicationReminders(medications: Medication[]): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    for (const med of medications) {
      for (const r of med.reminders) {
        const scene = r.sceneLabel ? ` · ${r.sceneLabel}` : '';
        const note = med.note ? `（${med.note}）` : '';
        const content: Notifications.NotificationContentInput = {
          title: `💊 ${med.name}`,
          body: `该吃药了${scene}${note}`,
          data: { type: 'medication', medicationId: med.id, reminderId: r.id },
        };
        for (const date of upcomingDates(r.timeOfDay)) {
          try {
            await Notifications.scheduleNotificationAsync({
              content,
              trigger: {
                type: Notifications.SchedulableTriggerInputTypes.DATE,
                date,
                ...(Platform.OS === 'android' ? { channelId: MED_CHANNEL_ID } : {}),
              },
            });
          } catch {
            // 单条排期失败（如系统调度上限）不阻断其余提醒
          }
        }
      }
    }
  } catch {
    // 通知不可用时静默降级（模拟器/权限被拒场景）
  }
}
