import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { Db } from './db.js';
import {
  rowToEntry, validateEntryInput, ValidationError,
  rowToMedication, rowToReminderRule, rowToDoseLog, validateMedicationInput,
  type DailyEntry, type Medication, type Profile, type ReminderRule, type ReminderInput,
} from './types.js';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** 读取单个药品（含提醒规则） */
async function loadMedication(db: Db, id: string): Promise<Medication | null> {
  const { rows: meds } = await db.query('SELECT * FROM medications WHERE id = $1', [id]);
  if (meds.length === 0) return null;
  const { rows: reminders } = await db.query(
    'SELECT * FROM medication_reminders WHERE medication_id = $1 ORDER BY time_of_day', [id],
  );
  return rowToMedication(meds[0], reminders.map(rowToReminderRule) as ReminderRule[]);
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

/** 运行环境变量（Node 来自 process.env，Workers 来自 c.env 注入） */
export type AppEnv = Record<string, string | undefined>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// ---------- 密码哈希（PBKDF2-SHA256，Web Crypto 原生，Workers 可用） ----------
const PBKDF2_ITERATIONS = 60000;

function toB64(buf: ArrayBuffer | Uint8Array): string {
  return btoa(String.fromCharCode(...new Uint8Array(buf as ArrayBuffer)));
}

function fromB64(b64: string): Uint8Array {
  return Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0));
}

async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    key,
    256,
  );
  return `pbkdf2$${PBKDF2_ITERATIONS}$${toB64(salt)}$${toB64(bits)}`;
}

async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [algo, iterStr, saltB64, hashB64] = stored.split('$');
  const iterations = Number(iterStr);
  if (algo !== 'pbkdf2' || !iterations || !saltB64 || !hashB64) return false;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: fromB64(saltB64) as BufferSource, iterations, hash: 'SHA-256' },
    key,
    256,
  );
  const expected = fromB64(hashB64);
  const actual = new Uint8Array(bits);
  if (expected.length !== actual.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i += 1) diff |= expected[i] ^ actual[i];
  return diff === 0;
}

/** 创建 Hono 应用：同一套路由跑在 Node（本地开发）和 Cloudflare Workers（线上） */
export function createApp(db: Db, env: AppEnv = process.env) {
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

  // ---------- medications（用药提醒） ----------

  // 药品列表（含提醒规则）
  app.get('/api/medications', async (c) => {
    const { rows: meds } = await db.query(
      'SELECT * FROM medications ORDER BY sort_order, created_at',
    );
    const { rows: reminders } = await db.query(
      'SELECT * FROM medication_reminders ORDER BY time_of_day',
    );
    const byMed = new Map<string, ReminderRule[]>();
    for (const r of reminders) {
      const medId = (r as { medication_id: string }).medication_id;
      const list = byMed.get(medId) ?? [];
      list.push(rowToReminderRule(r));
      byMed.set(medId, list);
    }
    return c.json(meds.map((m) => rowToMedication(m, byMed.get((m as { id: string }).id) ?? [])));
  });

  // 新建药品（连同提醒规则）
  app.post('/api/medications', async (c) => {
    const input = validateMedicationInput(await c.req.json());
    const now = Date.now();
    const medId = newId();
    await db.query(
      'INSERT INTO medications (id, name, color, note, sort_order, created_at) VALUES ($1,$2,$3,$4,0,$5)',
      [medId, input.name, input.color, input.note, now],
    );
    for (const r of input.reminders) {
      await db.query(
        'INSERT INTO medication_reminders (id, medication_id, time_of_day, scene_label) VALUES ($1,$2,$3,$4)',
        [newId(), medId, r.timeOfDay, r.sceneLabel],
      );
    }
    return c.json(await loadMedication(db, medId), 201);
  });

  // 更新药品（提醒规则全量替换，打卡记录保留）
  app.put('/api/medications/:id', async (c) => {
    const input = validateMedicationInput(await c.req.json());
    const id = c.req.param('id');
    const { rows: existing } = await db.query('SELECT id FROM medications WHERE id = $1', [id]);
    if (existing.length === 0) return c.json({ error: '药品不存在' }, 404);
    await db.query(
      'UPDATE medications SET name=$2, color=$3, note=$4 WHERE id=$1',
      [id, input.name, input.color, input.note],
    );
    // 提醒规则：内容相同的保留原行（保住其打卡记录），其余删除后重建
    const { rows: oldReminders } = await db.query(
      'SELECT * FROM medication_reminders WHERE medication_id = $1', [id],
    );
    const kept = new Set<string>();
    const rowsToInsert: ReminderInput[] = [];
    for (const r of input.reminders) {
      const match = oldReminders.find(
        (o) => !kept.has(o.id as string)
          && String(o.time_of_day).slice(0, 5) === r.timeOfDay
          && o.scene_label === r.sceneLabel,
      );
      if (match) kept.add(match.id as string);
      else rowsToInsert.push(r);
    }
    const dropIds = oldReminders.filter((o) => !kept.has(o.id as string)).map((o) => o.id);
    if (dropIds.length > 0) {
      await db.query(
        `DELETE FROM medication_reminders WHERE id = ANY($1)`, [dropIds],
      );
    }
    for (const r of rowsToInsert) {
      await db.query(
        'INSERT INTO medication_reminders (id, medication_id, time_of_day, scene_label) VALUES ($1,$2,$3,$4)',
        [newId(), id, r.timeOfDay, r.sceneLabel],
      );
    }
    return c.json(await loadMedication(db, id));
  });

  // 删除药品（提醒与打卡记录级联删除）
  app.delete('/api/medications/:id', async (c) => {
    const { rowCount } = await db.query('DELETE FROM medications WHERE id = $1', [c.req.param('id')]);
    if (rowCount === 0) return c.json({ error: '药品不存在' }, 404);
    return c.body(null, 204);
  });

  // ---------- dose-logs（用药打卡） ----------

  // 打卡（幂等：同一天同一提醒只保留最近一次）
  app.post('/api/dose-logs', async (c) => {
    const body = (await c.req.json()) as Record<string, unknown>;
    const reminderId = typeof body.reminderId === 'string' ? body.reminderId : '';
    const scheduledDate = typeof body.scheduledDate === 'string' ? body.scheduledDate : '';
    const scheduledTime = typeof body.scheduledTime === 'string' ? body.scheduledTime : '';
    if (!DATE_RE.test(scheduledDate)) return c.json({ error: 'scheduledDate 必须是 YYYY-MM-DD' }, 400);
    const { rows: existing } = await db.query(
      'SELECT id FROM medication_reminders WHERE id = $1', [reminderId],
    );
    if (existing.length === 0) return c.json({ error: '提醒规则不存在' }, 404);
    const takenAt = Date.now();
    const { rows } = await db.query(
      `INSERT INTO dose_logs (id, reminder_id, scheduled_date, scheduled_time, taken_at)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (reminder_id, scheduled_date)
       DO UPDATE SET taken_at = $5, scheduled_time = $4
       RETURNING *`,
      [newId(), reminderId, scheduledDate, scheduledTime.slice(0, 5), takenAt],
    );
    return c.json(rowToDoseLog(rows[0]), 201);
  });

  // 打卡记录区间查询
  app.get('/api/dose-logs', async (c) => {
    const { from, to } = c.req.query();
    const conds: string[] = [];
    const values: string[] = [];
    if (from) { values.push(from); conds.push(`scheduled_date >= $${values.length}`); }
    if (to) { values.push(to); conds.push(`scheduled_date <= $${values.length}`); }
    const where = conds.length > 0 ? `WHERE ${conds.join(' AND ')}` : '';
    const { rows } = await db.query(
      `SELECT * FROM dose_logs ${where} ORDER BY scheduled_date DESC, scheduled_time DESC`,
      values,
    );
    return c.json(rows.map(rowToDoseLog));
  });

  // ---------- auth（邮箱 + 密码：注册/登录） ----------

  // 注册（邮箱唯一，密码 PBKDF2 加盐哈希存储，绝不存明文）
  app.post('/api/auth/register', async (c) => {
    const body = (await c.req.json()) as Record<string, unknown>;
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    if (!EMAIL_RE.test(email)) return c.json({ error: '邮箱格式不正确' }, 400);
    if (password.length < 8) return c.json({ error: '密码至少 8 位' }, 400);
    if (password.length > 72) return c.json({ error: '密码过长' }, 400);

    const { rows: exists } = await db.query('SELECT id FROM users WHERE email = $1', [email]);
    if (exists.length > 0) return c.json({ error: '该邮箱已注册，请直接登录' }, 409);

    const passwordHash = await hashPassword(password);
    await db.query(
      'INSERT INTO users (id, email, password_hash, created_at) VALUES ($1, $2, $3, $4)',
      [newId(), email, passwordHash, Date.now()],
    );
    return c.json({ ok: true, email }, 201);
  });

  // 登录（失败提示统一，防用户枚举）
  app.post('/api/auth/login', async (c) => {
    const body = (await c.req.json()) as Record<string, unknown>;
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    if (!EMAIL_RE.test(email) || !password) return c.json({ error: '邮箱或密码错误' }, 400);

    const { rows } = await db.query('SELECT password_hash FROM users WHERE email = $1', [email]);
    const stored = rows.length > 0 ? String(rows[0].password_hash) : '';
    const ok = stored ? await verifyPassword(password, stored) : false;
    if (!ok) return c.json({ error: '邮箱或密码错误' }, 401);
    return c.json({ ok: true, email });
  });

  // 统一错误处理：校验错误 400，其余 500
  app.onError((err, c) => {
    if (err instanceof ValidationError) return c.json({ error: err.message }, 400);
    console.error('[api] 未处理错误:', err);
    return c.json({ error: '服务器内部错误' }, 500);
  });

  return app;
}
