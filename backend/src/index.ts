import { serve } from '@hono/node-server';
import { Pool, types } from 'pg';
import { createApp } from './app.js';
import type { Db } from './db.js';
import { initDb } from './schema.js';

// 后端配置：均可用环境变量覆盖
// 本地开发用 PGHOST/PGPORT/... 分项配置；云端用 DATABASE_URL 连接串
const config = {
  port: Number(process.env.PORT ?? 4000),
  databaseUrl: process.env.DATABASE_URL ?? '',
  pg: {
    host: process.env.PGHOST ?? '127.0.0.1',
    port: Number(process.env.PGPORT ?? 5432),
    user: process.env.PGUSER ?? 'postgres',
    password: process.env.PGPASSWORD ?? 'postgres',
    database: process.env.PGDATABASE ?? 'moodtrace',
  },
};

// DATE 列（OID 1082）直接返回 'YYYY-MM-DD' 字符串，避免本地时区转换导致日期偏移
types.setTypeParser(1082, (val: string) => val);

function createNodeDb(): Db {
  const pool = config.databaseUrl
    ? new Pool({
        connectionString: config.databaseUrl,
        // 托管 Postgres（Neon 等）要求 SSL；sslmode=disable 用于本地验证
        ssl: config.databaseUrl.includes('sslmode=disable') ? false : { rejectUnauthorized: false },
      })
    : new Pool(config.pg);
  return {
    query: async (text, params) => {
      const res = await pool.query(text, params as never[]);
      return { rows: res.rows, rowCount: res.rowCount ?? 0 };
    },
  };}

async function main() {
  const db = createNodeDb();
  await initDb(db);
  const app = createApp(db);
  serve({ fetch: app.fetch, port: config.port }, (info) => {
    console.log(`[api] MoodTrace 后端已启动: http://127.0.0.1:${info.port}/api/health`);
  });
}

main().catch((err) => {
  console.error('[api] 启动失败:', err);
  process.exit(1);
});
