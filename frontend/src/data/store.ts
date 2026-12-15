import AsyncStorage from '@react-native-async-storage/async-storage';
import type { DailyEntry, DoseLog, EntryInput, Medication, MedicationInput, Profile } from './types';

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

export interface MedicationStore {
  listMedications(): Promise<Medication[]>;
  createMedication(input: MedicationInput): Promise<Medication>;
  updateMedication(id: string, input: MedicationInput): Promise<Medication | null>;
  deleteMedication(id: string): Promise<void>;
}

export interface DoseLogStore {
  listDoseLogs(from?: string, to?: string): Promise<DoseLog[]>;
  /** 打卡（幂等：同一天同一提醒只保留最近一次） */
  takeDose(input: { reminderId: string; scheduledDate: string; scheduledTime: string }): Promise<DoseLog>;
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

// ---------- 用药提醒：本地实现 ----------

const MEDS_KEY = '@moodtrace/medications/v1';
const DOSE_LOGS_KEY = '@moodtrace/dose-logs/v1';

async function readMeds(): Promise<Medication[]> {
  const raw = await AsyncStorage.getItem(MEDS_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as Medication[];
  } catch {
    return [];
  }
}

async function writeMeds(meds: Medication[]): Promise<void> {
  await AsyncStorage.setItem(MEDS_KEY, JSON.stringify(meds));
}

async function readDoseLogs(): Promise<DoseLog[]> {
  const raw = await AsyncStorage.getItem(DOSE_LOGS_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as DoseLog[];
  } catch {
    return [];
  }
}

async function writeDoseLogs(logs: DoseLog[]): Promise<void> {
  await AsyncStorage.setItem(DOSE_LOGS_KEY, JSON.stringify(logs));
}

export const localMedicationStore: MedicationStore = {
  async listMedications() {
    return readMeds();
  },

  async createMedication(input) {
    const med: Medication = {
      id: newId(),
      createdAt: Date.now(),
      sortOrder: 0,
      name: input.name,
      color: input.color,
      note: input.note,
      reminders: input.reminders.map((r) => ({ id: newId(), ...r })),
    };
    const all = await readMeds();
    all.push(med);
    await writeMeds(all);
    return med;
  },

  async updateMedication(id, input) {
    const all = await readMeds();
    const idx = all.findIndex((m) => m.id === id);
    if (idx < 0) return null;
    const prev = all[idx];
    // 内容相同的提醒保留原 id（保住打卡记录），其余换新 id
    const kept = new Set<string>();
    const reminders = input.reminders.map((r) => {
      const match = prev.reminders.find(
        (o) => !kept.has(o.id) && o.timeOfDay === r.timeOfDay && o.sceneLabel === r.sceneLabel,
      );
      if (match) {
        kept.add(match.id);
        return { id: match.id, ...r };
      }
      return { id: newId(), ...r };
    });
    const updated: Medication = {
      ...prev,
      name: input.name,
      color: input.color,
      note: input.note,
      reminders,
    };
    all[idx] = updated;
    await writeMeds(all);
    return updated;
  },

  async deleteMedication(id) {
    const all = await readMeds();
    await writeMeds(all.filter((m) => m.id !== id));
    // 级联清掉该药品所有提醒的打卡记录
    const remindersOfMed = all.find((m) => m.id === id)?.reminders ?? [];
    const ids = new Set(remindersOfMed.map((r) => r.id));
    const logs = await readDoseLogs();
    await writeDoseLogs(logs.filter((l) => !ids.has(l.reminderId)));
  },
};

export const localDoseLogStore: DoseLogStore = {
  async listDoseLogs(from, to) {
    let logs = await readDoseLogs();
    if (from) logs = logs.filter((l) => l.scheduledDate >= from);
    if (to) logs = logs.filter((l) => l.scheduledDate <= to);
    return logs.sort((a, b) =>
      a.scheduledDate === b.scheduledDate
        ? b.scheduledTime.localeCompare(a.scheduledTime)
        : b.scheduledDate.localeCompare(a.scheduledDate),
    );
  },

  async takeDose(input) {
    const logs = await readDoseLogs();
    const idx = logs.findIndex(
      (l) => l.reminderId === input.reminderId && l.scheduledDate === input.scheduledDate,
    );
    const log: DoseLog = {
      id: idx >= 0 ? logs[idx].id : newId(),
      reminderId: input.reminderId,
      scheduledDate: input.scheduledDate,
      scheduledTime: input.scheduledTime.slice(0, 5),
      takenAt: Date.now(),
    };
    if (idx >= 0) logs[idx] = log;
    else logs.push(log);
    await writeDoseLogs(logs);
    return log;
  },
};
