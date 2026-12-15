import type { Db } from './db.js';

/** 单条执行：Neon 等 prepared-statement 驱动不支持一次传多条 SQL。 */
const STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS entries (
    id              TEXT PRIMARY KEY,
    date            DATE NOT NULL,
    created_at      BIGINT NOT NULL,
    updated_at      BIGINT NOT NULL,
    mood            SMALLINT CHECK (mood BETWEEN 1 AND 5),
    energy          SMALLINT CHECK (energy BETWEEN 1 AND 5),
    sleep_start     TIMESTAMPTZ,
    sleep_end       TIMESTAMPTZ,
    sleep_duration  INTEGER CHECK (sleep_duration >= 0),
    sleep_quality   SMALLINT CHECK (sleep_quality BETWEEN 1 AND 5),
    night_awakening BOOLEAN,
    diary_text      TEXT NOT NULL DEFAULT '',
    notes           TEXT NOT NULL DEFAULT ''
  )`,
  `CREATE INDEX IF NOT EXISTS idx_entries_date ON entries (date)`,
  `CREATE TABLE IF NOT EXISTS profiles (
    id          TEXT PRIMARY KEY,
    nickname    TEXT NOT NULL DEFAULT '',
    created_at  BIGINT NOT NULL,
    theme       TEXT NOT NULL DEFAULT 'light',
    onboarded   BOOLEAN NOT NULL DEFAULT FALSE
  )`,
];

/** 启动时建表（幂等）。托管库已存在，无需 CREATE DATABASE。 */
export async function initDb(db: Db): Promise<void> {
  for (const sql of STATEMENTS) {
    await db.query(sql);
  }
}
