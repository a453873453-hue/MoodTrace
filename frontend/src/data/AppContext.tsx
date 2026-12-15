import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { DailyEntry, EntryInput, Profile } from './types';
import { localEntryStore, localProfileStore, type EntryStore, type ProfileStore } from './store';
import { probeBackend, remoteEntryStore, remoteProfileStore } from './remoteStore';

export type DataSource = 'remote' | 'local';

interface AppState {
  ready: boolean;
  /** 当前数据源：remote = Express/PostgreSQL 后端，local = 本机 AsyncStorage（后端不可达时自动降级） */
  dataSource: DataSource;
  entries: DailyEntry[];
  profile: Profile;
  createEntry: (input: EntryInput) => Promise<DailyEntry>;
  updateEntry: (id: string, patch: EntryInput) => Promise<DailyEntry | null>;
  deleteEntry: (id: string) => Promise<void>;
  deleteAllEntries: () => Promise<void>;
  setNickname: (nickname: string) => Promise<void>;
  completeOnboarding: () => Promise<void>;
}

const AppContext = createContext<AppState | null>(null);

interface Stores {
  entry: EntryStore;
  profile: ProfileStore;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [dataSource, setDataSource] = useState<DataSource>('local');
  const [entries, setEntries] = useState<DailyEntry[]>([]);
  const [profile, setProfile] = useState<Profile>({
    id: 'local-user',
    nickname: '',
    createdAt: 0,
    theme: 'light',
    onboarded: false,
  });

  // 启动时探测后端：可达则走 Express/PostgreSQL，否则回退本地存储
  const storesRef = useRef<Stores>({ entry: localEntryStore, profile: localProfileStore });

  useEffect(() => {
    (async () => {
      const remote = await probeBackend();
      const stores: Stores = remote
        ? { entry: remoteEntryStore, profile: remoteProfileStore }
        : { entry: localEntryStore, profile: localProfileStore };
      storesRef.current = stores;
      setDataSource(remote ? 'remote' : 'local');
      const [entryList, p] = await Promise.all([stores.entry.listEntries(), stores.profile.getProfile()]);
      setEntries(entryList);
      setProfile(p);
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

  const value = useMemo<AppState>(
    () => ({
      ready,
      dataSource,
      entries,
      profile,
      createEntry,
      updateEntry,
      deleteEntry,
      deleteAllEntries,
      setNickname,
      completeOnboarding,
    }),
    [ready, dataSource, entries, profile, createEntry, updateEntry, deleteEntry, deleteAllEntries, setNickname, completeOnboarding],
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
