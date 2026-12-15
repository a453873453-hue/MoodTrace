import { Pool, types } from 'pg';
import { config } from './config.js';

// DATE 列（OID 1082）直接返回 'YYYY-MM-DD' 字符串，避免本地时区转换导致日期偏移
types.setTypeParser(1082, (val: string) => val);

/** 主连接池（业务库） */
export const pool = config.databaseUrl
  ? new Pool({
      connectionString: config.databaseUrl,
      // 托管 Postgres（Neon/Supabase/Render）普遍要求 SSL；
      // 连接串带 sslmode=disable 时关闭（用于本地验证 DATABASE_URL 模式）
      ssl: config.databaseUrl.includes('sslmode=disable')
        ? false
        : { rejectUnauthorized: false },
    })
  : new Pool({
      host: config.pg.host,
      port: config.pg.port,
      user: config.pg.user,
      password: config.pg.password,
      database: config.pg.database,
    });

/** 确保业务库存在：先连默认 postgres 库创建（仅本地分项配置模式；DATABASE_URL 模式下库已由托管方建好） */
async function ensureDatabase(): Promise<void> {
  if (config.databaseUrl) return;
  const admin = new Pool({
    host: config.pg.host,
    port: config.pg.port,
    user: config.pg.user,
    password: config.pg.password,
    database: 'postgres',
  });
  try {
    const { rows } = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [config.pg.database]);
    if (rows.length === 0) {
      await admin.query(`CREATE DATABASE ${quoteIdent(config.pg.database)}`);
      console.log(`[db] 已创建数据库 ${config.pg.database}`);
    }
  } finally {
    await admin.end();
  }
}

function quoteIdent(name: string): string {
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name)) throw new Error(`非法数据库名: ${name}`);
  return `"${name}"`;
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS entries (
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
);
CREATE INDEX IF NOT EXISTS idx_entries_date ON entries (date);

CREATE TABLE IF NOT EXISTS profiles (
  id          TEXT PRIMARY KEY,
  nickname    TEXT NOT NULL DEFAULT '',
  created_at  BIGINT NOT NULL,
  theme       TEXT NOT NULL DEFAULT 'light',
  onboarded   BOOLEAN NOT NULL DEFAULT FALSE
);
`;

/** 启动时调用：建库 + 建表 */
export async function initDb(): Promise<void> {
  await ensureDatabase();
  await pool.query(SCHEMA);
  console.log('[db] 表结构就绪');
}
