import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { Db } from './db.js';
import { rowToEntry, validateEntryInput, ValidationError, type DailyEntry, type Profile } from './types.js';

function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToProfile(row: any): Profile {
  return {
    id: row.id,
    nickname: row.nickname,
    createdAt: Number(row.created_at),
    theme: row.theme,
    onboarded: row.onboarded,
  };
}

const LOCAL_ID = 'local-user';
const COLUMNS = `id, date, created_at, updated_at, mood, energy, sleep_start, sleep_end,
  sleep_duration, sleep_quality, night_awakening, diary_text, notes`;

/** 创建 Hono 应用：同一套路由跑在 Node（本地开发）和 Cloudflare Workers（线上） */
export function createApp(db: Db) {
  const app = new Hono();

  app.use('/api/*', cors());

  app.get('/api/health', (c) =>
    c.json({ ok: true, service: 'moodtrace-backend', time: new Date().toISOString() }));

  // ---------- entries ----------

  // 列表（可选日期范围），按日期倒序、同日按创建时间倒序
  app.get('/api/entries', async (c) => {
    const { from, to } = c.req.query();
    const conds: string[] = [];
    const values: string[] = [];
    if (from) { values.push(from); conds.push(`date >= $${values.length}`); }
    if (to) { values.push(to); conds.push(`date <= $${values.length}`); }
    const where = conds.length > 0 ? `WHERE ${conds.join(' AND ')}` : '';
    const { rows } = await db.query(
      `SELECT ${COLUMNS} FROM entries ${where} ORDER BY date DESC, created_at DESC`,
      values,
    );
    return c.json(rows.map(rowToEntry));
  });

  // 单条
  app.get('/api/entries/:id', async (c) => {
    const { rows } = await db.query(`SELECT ${COLUMNS} FROM entries WHERE id = $1`, [c.req.param('id')]);
    if (rows.length === 0) return c.json({ error: '记录不存在' }, 404);
    return c.json(rowToEntry(rows[0]));
  });

  // 新建
  app.post('/api/entries', async (c) => {
    const input = validateEntryInput(await c.req.json());
    const now = Date.now();
    const entry: DailyEntry = { id: newId(), createdAt: now, updatedAt: now, ...input };
    await db.query(
      `INSERT INTO entries (id, date, created_at, updated_at, mood, energy, sleep_start, sleep_end,
        sleep_duration, sleep_quality, night_awakening, diary_text, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
      [entry.id, entry.date, entry.createdAt, entry.updatedAt, entry.mood, entry.energy,
        entry.sleepStart, entry.sleepEnd, entry.sleepDuration, entry.sleepQuality,
        entry.nightAwakening, entry.diaryText, entry.notes],
    );
    return c.json(entry, 201);
  });

  // 更新（createdAt 不可变）
  app.put('/api/entries/:id', async (c) => {
    const input = validateEntryInput(await c.req.json());
    const id = c.req.param('id');
    const { rows: existing } = await db.query('SELECT created_at FROM entries WHERE id = $1', [id]);
    if (existing.length === 0) return c.json({ error: '记录不存在' }, 404);
    const { rows } = await db.query(
      `UPDATE entries SET date=$2, updated_at=$3, mood=$4, energy=$5, sleep_start=$6, sleep_end=$7,
        sleep_duration=$8, sleep_quality=$9, night_awakening=$10, diary_text=$11, notes=$12
       WHERE id=$1 RETURNING ${COLUMNS}`,
      [id, input.date, Date.now(), input.mood, input.energy, input.sleepStart, input.sleepEnd,
        input.sleepDuration, input.sleepQuality, input.nightAwakening, input.diaryText, input.notes],
    );
    return c.json(rowToEntry(rows[0]));
  });

  // 删除单条
  app.delete('/api/entries/:id', async (c) => {
    const { rowCount } = await db.query('DELETE FROM entries WHERE id = $1', [c.req.param('id')]);
    if (rowCount === 0) return c.json({ error: '记录不存在' }, 404);
    return c.body(null, 204);
  });

  // 清空（数据管理）
  app.delete('/api/entries', async (c) => {
    await db.query('DELETE FROM entries');
    return c.body(null, 204);
  });

  // ---------- profile ----------

  // 读取个人信息（不存在时返回默认）
  app.get('/api/profile', async (c) => {
    const { rows } = await db.query('SELECT * FROM profiles WHERE id = $1', [LOCAL_ID]);
    if (rows.length === 0) {
      return c.json({ id: LOCAL_ID, nickname: '', createdAt: 0, theme: 'light', onboarded: false } satisfies Profile);
    }
    return c.json(rowToProfile(rows[0]));
  });

  // 保存个人信息（upsert）
  app.put('/api/profile', async (c) => {
    const body = (await c.req.json()) as Partial<Profile>;
    const now = Date.now();
    const { rows } = await db.query(
      `INSERT INTO profiles (id, nickname, created_at, theme, onboarded)
       VALUES ($1, $2, $3, 'light', $4)
       ON CONFLICT (id) DO UPDATE SET nickname = $2, onboarded = $4
       RETURNING *`,
      [LOCAL_ID, typeof body.nickname === 'string' ? body.nickname : '', now, body.onboarded === true],
    );
    return c.json(rowToProfile(rows[0]));
  });

  // 统一错误处理：校验错误 400，其余 500
  app.onError((err, c) => {
    if (err instanceof ValidationError) return c.json({ error: err.message }, 400);
    console.error('[api] 未处理错误:', err);
    return c.json({ error: '服务器内部错误' }, 500);
  });

  return app;
}
