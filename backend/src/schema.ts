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
  // ---------- 用药提醒 ----------
  `CREATE TABLE IF NOT EXISTS medications (
    id          TEXT PRIMARY KEY,
    name        TEXT NOT NULL,
    color       TEXT NOT NULL,
    note        TEXT NOT NULL DEFAULT '',
    sort_order  INTEGER NOT NULL DEFAULT 0,
    created_at  BIGINT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS medication_reminders (
    id              TEXT PRIMARY KEY,
    medication_id   TEXT NOT NULL REFERENCES medications(id) ON DELETE CASCADE,
    time_of_day     TEXT NOT NULL,              -- 'HH:MM'，本地时间
    scene_label     TEXT NOT NULL DEFAULT ''    -- 早饭后/午饭后/晚饭后/睡前/自定义
  )`,
  `CREATE TABLE IF NOT EXISTS dose_logs (
    id              TEXT PRIMARY KEY,
    reminder_id     TEXT NOT NULL REFERENCES medication_reminders(id) ON DELETE CASCADE,
    scheduled_date  DATE NOT NULL,              -- 本地日期 'YYYY-MM-DD'
    scheduled_time  TEXT NOT NULL,              -- 'HH:MM'，冗余存储防提醒改时间后失真
    taken_at        BIGINT NOT NULL,
    UNIQUE (reminder_id, scheduled_date)        -- 一天一次，重复打卡幂等
  )`,
  `CREATE INDEX IF NOT EXISTS idx_dose_logs_date ON dose_logs (scheduled_date)`,
  // ---------- 邮箱验证码 ----------
  // ---------- 埋点事件 ----------
  `CREATE TABLE IF NOT EXISTS events (
    id          TEXT PRIMARY KEY,
    user_email  TEXT NOT NULL,
    event_type  TEXT NOT NULL,
    payload     TEXT NOT NULL DEFAULT '{}',
    created_at  BIGINT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_events_created ON events (created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_events_user ON events (user_email, created_at DESC)`,
  // ---------- 邮箱账号（密码哈希存储） ----------
  `CREATE TABLE IF NOT EXISTS users (
    id            TEXT PRIMARY KEY,
    email         TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role          TEXT NOT NULL DEFAULT 'user',
    created_at    BIGINT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS verification_codes (
    id          TEXT PRIMARY KEY,
    email       TEXT NOT NULL,
    code        TEXT NOT NULL,
    expires_at  BIGINT NOT NULL,
    attempts    INTEGER NOT NULL DEFAULT 0,
    consumed    BOOLEAN NOT NULL DEFAULT FALSE,
    created_at  BIGINT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_verification_codes_email ON verification_codes (email, created_at)`,
];

/** 老库轻量迁移：users 表缺 role 列时补上（PostgreSQL 无 ADD COLUMN IF NOT EXISTS） */
async function migrate(db: Db): Promise<void> {
  try {
    await db.query(`ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'user'`);
  } catch {
    // 列已存在，忽略
  }
}

/** 启动时建表（幂等）。托管库已存在，无需 CREATE DATABASE。 */
export async function initDb(db: Db): Promise<void> {
  for (const sql of STATEMENTS) {
    await db.query(sql);
  }
  await migrate(db);
}
