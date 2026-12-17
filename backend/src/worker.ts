import { Client } from '@neondatabase/serverless';
import { createApp } from './app.js';
import type { Db } from './db.js';
import { initDb } from './schema.js';

type Env = { DATABASE_URL: string; RESEND_API_KEY?: string; RESEND_FROM?: string };

/**
 * Cloudflare Workers 入口：每个请求一个短连接（Neon serverless 通过 WebSocket），
 * 用完整 pg 协议以拿到准确的 rowCount（DELETE/UPDATE 受影响行数）。
 */
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const client = new Client(env.DATABASE_URL);
    await client.connect();
    try {
      const db: Db = {
        query: async (text, params) => {
          const res = await client.query(text, params as never[]);
          return { rows: res.rows, rowCount: res.rowCount ?? 0 };
        },
      };
      await initDb(db);
      return await createApp(db, env).fetch(request, env);
    } finally {
      await client.end();
    }
  },
};
