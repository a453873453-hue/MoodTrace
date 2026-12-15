import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { DailyEntry, DoseLog, EntryInput, Medication, MedicationInput, Profile } from './types';
import {
  localDoseLogStore, localEntryStore, localMedicationStore, localProfileStore,
  type DoseLogStore, type EntryStore, type MedicationStore, type ProfileStore,
} from './store';
import {
  probeBackend, remoteDoseLogStore, remoteEntryStore, remoteMedicationStore,
  remoteProfileStore,
} from './remoteStore';

export type DataSource = 'remote' | 'local';

const SETTINGS_KEY = '@moodtrace/settings/v1';

interface AppState {
  ready: boolean;
  /** 当前数据源：remote = Express/PostgreSQL 后端，local = 本机 AsyncStorage（后端不可达时自动降级） */
  dataSource: DataSource;
  entries: DailyEntry[];
  profile: Profile;
  medications: Medication[];
  doseLogs: DoseLog[];
  /** 打卡模式开关（本地偏好，纯提醒时不写打卡记录） */
  checkinMode: boolean;
  createEntry: (input: EntryInput) => Promise<DailyEntry>;
  updateEntry: (id: string, patch: EntryInput) => Promise<DailyEntry | null>;
  deleteEntry: (id: string) => Promise<void>;
  deleteAllEntries: () => Promise<void>;
  setNickname: (nickname: string) => Promise<void>;
  completeOnboarding: () => Promise<void>;
  createMedication: (input: MedicationInput) => Promise<Medication>;
  updateMedication: (id: string, input: MedicationInput) => Promise<Medication | null>;
  deleteMedication: (id: string) => Promise<void>;
  takeDose: (reminderId: string, scheduledDate: string, scheduledTime: string) => Promise<void>;
  setCheckinMode: (on: boolean) => Promise<void>;
}

const AppContext = createContext<AppState | null>(null);

interface Stores {
  entry: EntryStore;
  profile: ProfileStore;
  med: MedicationStore;
  dose: DoseLogStore;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [dataSource, setDataSource] = useState<DataSource>('local');
  const [entries, setEntries] = useState<DailyEntry[]>([]);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [doseLogs, setDoseLogs] = useState<DoseLog[]>([]);
  const [checkinMode, setCheckinModeState] = useState(false);
  const [profile, setProfile] = useState<Profile>({
    id: 'local-user',
    nickname: '',
    createdAt: 0,
    theme: 'light',
    onboarded: false,
  });

  // 启动时探测后端：可达则走 Express/PostgreSQL，否则回退本地存储
  const storesRef = useRef<Stores>({
    entry: localEntryStore, profile: localProfileStore,
    med: localMedicationStore, dose: localDoseLogStore,
  });

  useEffect(() => {
    (async () => {
      const remote = await probeBackend();
      const stores: Stores = remote
        ? { entry: remoteEntryStore, profile: remoteProfileStore, med: remoteMedicationStore, dose: remoteDoseLogStore }
        : { entry: localEntryStore, profile: localProfileStore, med: localMedicationStore, dose: localDoseLogStore };
      storesRef.current = stores;
      setDataSource(remote ? 'remote' : 'local');
      const [entryList, p, meds, logs, settingsRaw] = await Promise.all([
        stores.entry.listEntries(),
        stores.profile.getProfile(),
        stores.med.listMedications(),
        stores.dose.listDoseLogs(),
        AsyncStorage.getItem(SETTINGS_KEY),
      ]);
      setEntries(entryList);
      setProfile(p);
      setMedications(meds);
      setDoseLogs(logs);
      if (settingsRaw) {
        try {
          setCheckinModeState((JSON.parse(settingsRaw) as { checkinMode?: boolean }).checkinMode === true);
        } catch { /* 忽略损坏的设置 */ }
      }
      setReady(true);
    })();
  }, []);

  const refresh = useCallback(async () => {
    setEntries(await storesRef.current.entry.listEntries());
  }, []);

  const createEntry = useCallback(
    async (input: EntryInput) => {
      const entry = await storesRef.current.entry.createEntry(input);
      await refresh();
      return entry;
    },
    [refresh],
  );

  const updateEntry = useCallback(
    async (id: string, patch: EntryInput) => {
      const updated = await storesRef.current.entry.updateEntry(id, patch);
      await refresh();
      return updated;
    },
    [refresh],
  );

  const deleteEntry = useCallback(
    async (id: string) => {
      await storesRef.current.entry.deleteEntry(id);
      await refresh();
    },
    [refresh],
  );

  const deleteAllEntries = useCallback(async () => {
    await storesRef.current.entry.deleteAllEntries();
    await refresh();
  }, [refresh]);

  const setNickname = useCallback(
    async (nickname: string) => {
      const next = { ...profile, nickname };
      await storesRef.current.profile.saveProfile(next);
      setProfile(next);
    },
    [profile],
  );

  const completeOnboarding = useCallback(async () => {
    const next = { ...profile, onboarded: true };
    await storesRef.current.profile.saveProfile(next);
    setProfile(next);
  }, [profile]);

  // ---------- 用药提醒 ----------

  const refreshMeds = useCallback(async () => {
    setMedications(await storesRef.current.med.listMedications());
  }, []);

  const refreshDoseLogs = useCallback(async () => {
    setDoseLogs(await storesRef.current.dose.listDoseLogs());
  }, []);

  const createMedication = useCallback(
    async (input: MedicationInput) => {
      const med = await storesRef.current.med.createMedication(input);
      await refreshMeds();
      return med;
    },
    [refreshMeds],
  );

  const updateMedication = useCallback(
    async (id: string, input: MedicationInput) => {
      const updated = await storesRef.current.med.updateMedication(id, input);
      await refreshMeds();
      return updated;
    },
    [refreshMeds],
  );

  const deleteMedication = useCallback(
    async (id: string) => {
      await storesRef.current.med.deleteMedication(id);
      await Promise.all([refreshMeds(), refreshDoseLogs()]);
    },
    [refreshMeds, refreshDoseLogs],
  );

  const takeDose = useCallback(
    async (reminderId: string, scheduledDate: string, scheduledTime: string) => {
      await storesRef.current.dose.takeDose({ reminderId, scheduledDate, scheduledTime });
      await refreshDoseLogs();
    },
    [refreshDoseLogs],
  );

  const setCheckinMode = useCallback(async (on: boolean) => {
    setCheckinModeState(on);
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify({ checkinMode: on }));
  }, []);

  const value = useMemo<AppState>(
    () => ({
      ready,
      dataSource,
      entries,
      profile,
      medications,
      doseLogs,
      checkinMode,
      createEntry,
      updateEntry,
      deleteEntry,
      deleteAllEntries,
      setNickname,
      completeOnboarding,
      createMedication,
      updateMedication,
      deleteMedication,
      takeDose,
      setCheckinMode,
    }),
    [ready, dataSource, entries, profile, medications, doseLogs, checkinMode,
      createEntry, updateEntry, deleteEntry, deleteAllEntries, setNickname, completeOnboarding,
      createMedication, updateMedication, deleteMedication, takeDose, setCheckinMode],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

/** 某一天的全部记录（按创建时间正序） */
export function entriesOfDate(entries: DailyEntry[], date: string): DailyEntry[] {
  return entries.filter((e) => e.date === date).sort((a, b) => a.createdAt - b.createdAt);
}

/** 日历格子着色：取当天最后一次记录的情绪 */
export function latestEntryOfDate(entries: DailyEntry[], date: string): DailyEntry | null {
  const list = entriesOfDate(entries, date);
  return list.length > 0 ? list[list.length - 1] : null;
}
