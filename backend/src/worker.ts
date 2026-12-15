import { neon } from '@neondatabase/serverless';
import { createApp } from './app.js';
import type { Db } from './db.js';
import { initDb } from './schema.js';

type Env = { DATABASE_URL: string };

/** Cloudflare Workers 入口：每个请求创建轻量 app（Hono 路由注册开销可忽略），首次请求时幂等建表 */
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const sql = neon(env.DATABASE_URL) as unknown as {
      query: (text: string, params?: unknown[]) => Promise<Record<string, unknown>[]>;
    };
    const db: Db = {
      query: async (text, params) => {
        const rows = await sql.query(text, params);
        return { rows, rowCount: rows.length };
      },
    };
    await initDb(db);
    return createApp(db).fetch(request, env);
  },
};
