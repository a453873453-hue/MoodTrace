import { API_BASE } from './remoteStore';

/** 埋点事件类型（与后端 EVENT_TYPES 对齐） */
export type AnalyticsEvent =
  | 'app_open'
  | 'register'
  | 'login'
  | 'entry_saved'
  | 'dose_checked'
  | 'medication_added';

let appOpenSent = false;

/**
 * 关键动作埋点上报：fire-and-forget，失败静默，绝不阻塞业务流。
 * 后端未配置或网络异常时不影响 App 使用。
 */
export function trackEvent(
  email: string | null,
  eventType: AnalyticsEvent,
  payload: Record<string, unknown> = {},
): void {
  if (!email) return;
  void fetch(`${API_BASE}/api/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, event_type: eventType, payload }),
  }).catch(() => {});
}

/** App 启动埋点：每次冷启动只报一次 */
export function trackAppOpen(email: string | null): void {
  if (appOpenSent) return;
  appOpenSent = true;
  trackEvent(email, 'app_open');
}
