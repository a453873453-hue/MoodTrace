import type { EntryStore, ProfileStore } from './store';
import type { DailyEntry, EntryInput, Profile } from './types';

/**
 * Express + PostgreSQL 后端实现。
 * 接口与本地 store 完全一致，AppContext 启动时探测后端可达性后二选一。
 */
export const API_BASE = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const resp = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    ...init,
  });
  if (!resp.ok) {
    let message = `HTTP ${resp.status}`;
    try {
      const body = (await resp.json()) as { error?: string };
      if (body.error) message = body.error;
    } catch {
      // 保留默认错误信息
    }
    throw new Error(message);
  }
  if (resp.status === 204) return undefined as T;
  return (await resp.json()) as T;
}

export const remoteEntryStore: EntryStore = {
  listEntries: () => request<DailyEntry[]>('/api/entries'),
  getEntry: (id) => request<DailyEntry>(`/api/entries/${id}`),
  createEntry: (input: EntryInput) =>
    request<DailyEntry>('/api/entries', { method: 'POST', body: JSON.stringify(input) }),
  updateEntry: (id, patch: EntryInput) =>
    request<DailyEntry>(`/api/entries/${id}`, { method: 'PUT', body: JSON.stringify(patch) }),
  deleteEntry: (id) => request<void>(`/api/entries/${id}`, { method: 'DELETE' }),
  deleteAllEntries: () => request<void>('/api/entries', { method: 'DELETE' }),
};

export const remoteProfileStore: ProfileStore = {
  getProfile: () => request<Profile>('/api/profile'),
  saveProfile: async (profile) => {
    await request<Profile>('/api/profile', { method: 'PUT', body: JSON.stringify(profile) });
  },
};

/** 探测后端是否可达（短超时） */
export async function probeBackend(timeoutMs = 1500): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const resp = await fetch(`${API_BASE}/api/health`, { signal: controller.signal });
    clearTimeout(timer);
    return resp.ok;
  } catch {
    return false;
  }
}
