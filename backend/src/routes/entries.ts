import { Router } from 'express';
import { pool } from '../db.js';
import { rowToEntry, validateEntryInput, type DailyEntry } from '../types.js';

export const entriesRouter = Router();

function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

const COLUMNS = `id, date, created_at, updated_at, mood, energy, sleep_start, sleep_end,
  sleep_duration, sleep_quality, night_awakening, diary_text, notes`;

// 列表（可选日期范围），按日期倒序、同日按创建时间倒序
entriesRouter.get('/', async (req, res, next) => {
  try {
    const { from, to } = req.query as { from?: string; to?: string };
    const conds: string[] = [];
    const values: string[] = [];
    if (from) { values.push(from); conds.push(`date >= $${values.length}`); }
    if (to) { values.push(to); conds.push(`date <= $${values.length}`); }
    const where = conds.length > 0 ? `WHERE ${conds.join(' AND ')}` : '';
    const { rows } = await pool.query(
      `SELECT ${COLUMNS} FROM entries ${where} ORDER BY date DESC, created_at DESC`,
      values,
    );
    res.json(rows.map(rowToEntry));
  } catch (err) { next(err); }
});

// 单条
entriesRouter.get('/:id', async (req, res, next) => {
  try {
    const { rows } = await pool.query(`SELECT ${COLUMNS} FROM entries WHERE id = $1`, [req.params.id]);
    if (rows.length === 0) { res.status(404).json({ error: '记录不存在' }); return; }
    res.json(rowToEntry(rows[0]));
  } catch (err) { next(err); }
});

// 新建
entriesRouter.post('/', async (req, res, next) => {
  try {
    const input = validateEntryInput(req.body);
    const now = Date.now();
    const entry: DailyEntry = { id: newId(), createdAt: now, updatedAt: now, ...input };
    await pool.query(
      `INSERT INTO entries (id, date, created_at, updated_at, mood, energy, sleep_start, sleep_end,
        sleep_duration, sleep_quality, night_awakening, diary_text, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
      [entry.id, entry.date, entry.createdAt, entry.updatedAt, entry.mood, entry.energy,
        entry.sleepStart, entry.sleepEnd, entry.sleepDuration, entry.sleepQuality,
        entry.nightAwakening, entry.diaryText, entry.notes],
    );
    res.status(201).json(entry);
  } catch (err) { next(err); }
});

// 更新（createdAt 不可变）
entriesRouter.put('/:id', async (req, res, next) => {
  try {
    const input = validateEntryInput(req.body);
    const { rows: existing } = await pool.query('SELECT created_at FROM entries WHERE id = $1', [req.params.id]);
    if (existing.length === 0) { res.status(404).json({ error: '记录不存在' }); return; }
    const { rows } = await pool.query(
      `UPDATE entries SET date=$2, updated_at=$3, mood=$4, energy=$5, sleep_start=$6, sleep_end=$7,
        sleep_duration=$8, sleep_quality=$9, night_awakening=$10, diary_text=$11, notes=$12
       WHERE id=$1 RETURNING ${COLUMNS}`,
      [req.params.id, input.date, Date.now(), input.mood, input.energy, input.sleepStart, input.sleepEnd,
        input.sleepDuration, input.sleepQuality, input.nightAwakening, input.diaryText, input.notes],
    );
    res.json(rowToEntry(rows[0]));
  } catch (err) { next(err); }
});

// 删除单条
entriesRouter.delete('/:id', async (req, res, next) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM entries WHERE id = $1', [req.params.id]);
    if (rowCount === 0) { res.status(404).json({ error: '记录不存在' }); return; }
    res.status(204).end();
  } catch (err) { next(err); }
});

// 清空（数据管理）
entriesRouter.delete('/', async (_req, res, next) => {
  try {
    await pool.query('DELETE FROM entries');
    res.status(204).end();
  } catch (err) { next(err); }
});
