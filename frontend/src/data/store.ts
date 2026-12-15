import AsyncStorage from '@react-native-async-storage/async-storage';
import type { DailyEntry, EntryInput, Profile } from './types';

/**
 * 数据层抽象。
 * 当前实现：AsyncStorage（本地持久化，符合 PRD 隐私优先原则）。
 * 后续接入 Express + PostgreSQL 后端时，新增一个实现同一接口的
 * RemoteStore（fetch 调用 REST API）即可，UI 层无需改动。
 */
export interface EntryStore {
  listEntries(): Promise<DailyEntry[]>;
  getEntry(id: string): Promise<DailyEntry | null>;
  createEntry(input: EntryInput): Promise<DailyEntry>;
  updateEntry(id: string, patch: EntryInput): Promise<DailyEntry | null>;
  deleteEntry(id: string): Promise<void>;
  deleteAllEntries(): Promise<void>;
}

export interface ProfileStore {
  getProfile(): Promise<Profile>;
  saveProfile(profile: Profile): Promise<void>;
}

const ENTRIES_KEY = '@moodtrace/entries/v1';
const PROFILE_KEY = '@moodtrace/profile/v1';

function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

async function readAll(): Promise<DailyEntry[]> {
  const raw = await AsyncStorage.getItem(ENTRIES_KEY);
  if (!raw) return [];
  try {
    const list = JSON.parse(raw) as DailyEntry[];
    // 按日期倒序、同日按创建时间倒序
    return list.sort((a, b) => (a.date === b.date ? b.createdAt - a.createdAt : a.date < b.date ? 1 : -1));
  } catch {
    return [];
  }
}

async function writeAll(entries: DailyEntry[]): Promise<void> {
  await AsyncStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
}

export const localEntryStore: EntryStore = {
  async listEntries() {
    return readAll();
  },

  async getEntry(id) {
    const all = await readAll();
    return all.find((e) => e.id === id) ?? null;
  },

  async createEntry(input) {
    const now = Date.now();
    const entry: DailyEntry = { id: newId(), createdAt: now, updatedAt: now, ...input };
    const all = await readAll();
    all.unshift(entry);
    await writeAll(all);
    return entry;
  },

  async updateEntry(id, patch) {
    const all = await readAll();
    const idx = all.findIndex((e) => e.id === id);
    if (idx < 0) return null;
    const updated: DailyEntry = {
      ...all[idx],
      ...patch,
      id, // id 与 createdAt 不可变
      createdAt: all[idx].createdAt,
      updatedAt: Date.now(),
    };
    all[idx] = updated;
    await writeAll(all);
    return updated;
  },

  async deleteEntry(id) {
    const all = await readAll();
    await writeAll(all.filter((e) => e.id !== id));
  },

  async deleteAllEntries() {
    await AsyncStorage.removeItem(ENTRIES_KEY);
  },
};

const DEFAULT_PROFILE: Profile = {
  id: 'local-user',
  nickname: '',
  createdAt: Date.now(),
  theme: 'light',
  onboarded: false,
};

export const localProfileStore: ProfileStore = {
  async getProfile() {
    const raw = await AsyncStorage.getItem(PROFILE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    try {
      return { ...DEFAULT_PROFILE, ...(JSON.parse(raw) as Partial<Profile>) };
    } catch {
      return DEFAULT_PROFILE;
    }
  },

  async saveProfile(profile) {
    await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  },
};
