import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { initDb, pool } from './db.js';
import { entriesRouter } from './routes/entries.js';
import { profileRouter } from './routes/profile.js';
import { ValidationError } from './types.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'moodtrace-backend', time: new Date().toISOString() });
});

app.use('/api/entries', entriesRouter);
app.use('/api/profile', profileRouter);

// 统一错误处理
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (err instanceof ValidationError) {
    res.status(400).json({ error: err.message });
    return;
  }
  console.error('[api] 未处理错误:', err);
  res.status(500).json({ error: '服务器内部错误' });
});

async function main() {
  await initDb();
  app.listen(config.port, () => {
    console.log(`[api] MoodTrace 后端已启动: http://127.0.0.1:${config.port}/api/health`);
  });
}

process.on('SIGINT', async () => { await pool.end(); process.exit(0); });
process.on('SIGTERM', async () => { await pool.end(); process.exit(0); });

main().catch((err) => {
  console.error('[api] 启动失败:', err);
  process.exit(1);
});
