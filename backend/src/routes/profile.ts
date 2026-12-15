import { Router } from 'express';
import { pool } from '../db.js';
import type { Profile } from '../types.js';

export const profileRouter = Router();

const LOCAL_ID = 'local-user';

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

// 读取个人信息（不存在时返回默认）
profileRouter.get('/', async (_req, res, next) => {
  try {
    const { rows } = await pool.query('SELECT * FROM profiles WHERE id = $1', [LOCAL_ID]);
    if (rows.length === 0) {
      res.json({ id: LOCAL_ID, nickname: '', createdAt: 0, theme: 'light', onboarded: false } satisfies Profile);
      return;
    }
    res.json(rowToProfile(rows[0]));
  } catch (err) { next(err); }
});

// 保存个人信息（upsert）
profileRouter.put('/', async (req, res, next) => {
  try {
    const body = req.body as Partial<Profile>;
    const now = Date.now();
    const { rows } = await pool.query(
      `INSERT INTO profiles (id, nickname, created_at, theme, onboarded)
       VALUES ($1, $2, $3, 'light', $4)
       ON CONFLICT (id) DO UPDATE SET nickname = $2, onboarded = $4
       RETURNING *`,
      [LOCAL_ID, typeof body.nickname === 'string' ? body.nickname : '', now, body.onboarded === true],
    );
    res.json(rowToProfile(rows[0]));
  } catch (err) { next(err); }
});
