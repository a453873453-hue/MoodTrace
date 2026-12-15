// 与前端 src/data/types.ts 对齐的数据结构
export interface DailyEntry {
  id: string;
  date: string; // YYYY-MM-DD
  createdAt: number;
  updatedAt: number;
  mood: number | null;
  energy: number | null;
  sleepStart: string | null; // ISO
  sleepEnd: string | null; // ISO
  sleepDuration: number | null; // 分钟
  sleepQuality: number | null;
  nightAwakening: boolean | null;
  diaryText: string;
  notes: string;
}

export interface EntryInput {
  date: string;
  mood: number | null;
  energy: number | null;
  sleepStart: string | null;
  sleepEnd: string | null;
  sleepDuration: number | null;
  sleepQuality: number | null;
  nightAwakening: boolean | null;
  diaryText: string;
  notes: string;
}

export interface Profile {
  id: string;
  nickname: string;
  createdAt: number;
  theme: 'light';
  onboarded: boolean;
}

// ---------- 用药提醒 ----------

export interface ReminderRule {
  id: string;
  timeOfDay: string; // 'HH:MM'，本地时间
  sceneLabel: string; // 早饭后/午饭后/晚饭后/睡前/自定义
}

export interface Medication {
  id: string;
  name: string;
  color: string;
  note: string;
  sortOrder: number;
  createdAt: number;
  reminders: ReminderRule[];
}

export interface ReminderInput {
  timeOfDay: string;
  sceneLabel: string;
}

export interface MedicationInput {
  name: string;
  color: string;
  note: string;
  reminders: ReminderInput[];
}

export interface DoseLog {
  id: string;
  reminderId: string;
  scheduledDate: string; // YYYY-MM-DD（本地日期）
  scheduledTime: string; // 'HH:MM'
  takenAt: number;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function levelOrNull(v: unknown, field: string): number | null {
  if (v == null) return null;
  if (typeof v !== 'number' || !Number.isInteger(v) || v < 1 || v > 5) {
    throw new ValidationError(`${field} 必须是 1-5 的整数或 null`);
  }
  return v;
}

export class ValidationError extends Error {}

/** 校验并规范化新建/更新输入（PRD：各项均可空，但至少一项有内容） */
export function validateEntryInput(body: unknown): EntryInput {
  if (typeof body !== 'object' || body == null) throw new ValidationError('请求体必须是 JSON 对象');
  const b = body as Record<string, unknown>;

  const date = b.date;
  if (typeof date !== 'string' || !DATE_RE.test(date)) throw new ValidationError('date 必须是 YYYY-MM-DD');

  let sleepStart: string | null = null;
  let sleepEnd: string | null = null;
  if (b.sleepStart != null) {
    if (typeof b.sleepStart !== 'string' || Number.isNaN(Date.parse(b.sleepStart))) throw new ValidationError('sleepStart 必须是 ISO 时间');
    sleepStart = new Date(b.sleepStart).toISOString();
  }
  if (b.sleepEnd != null) {
    if (typeof b.sleepEnd !== 'string' || Number.isNaN(Date.parse(b.sleepEnd))) throw new ValidationError('sleepEnd 必须是 ISO 时间');
    sleepEnd = new Date(b.sleepEnd).toISOString();
  }

  let sleepDuration: number | null = null;
  if (b.sleepDuration != null) {
    if (typeof b.sleepDuration !== 'number' || !Number.isInteger(b.sleepDuration) || b.sleepDuration < 0) {
      throw new ValidationError('sleepDuration 必须是非负整数分钟数或 null');
    }
    sleepDuration = b.sleepDuration;
  }

  let nightAwakening: boolean | null = null;
  if (b.nightAwakening != null) {
    if (typeof b.nightAwakening !== 'boolean') throw new ValidationError('nightAwakening 必须是布尔值或 null');
    nightAwakening = b.nightAwakening;
  }

  const input: EntryInput = {
    date,
    mood: levelOrNull(b.mood, 'mood'),
    energy: levelOrNull(b.energy, 'energy'),
    sleepStart,
    sleepEnd,
    sleepDuration,
    sleepQuality: levelOrNull(b.sleepQuality, 'sleepQuality'),
    nightAwakening,
    diaryText: typeof b.diaryText === 'string' ? b.diaryText : '',
    notes: typeof b.notes === 'string' ? b.notes : '',
  };

  const hasContent =
    input.mood != null ||
    input.energy != null ||
    input.sleepStart != null ||
    input.sleepEnd != null ||
    input.sleepDuration != null ||
    input.sleepQuality != null ||
    input.nightAwakening != null ||
    input.diaryText.trim().length > 0 ||
    input.notes.trim().length > 0;
  if (!hasContent) throw new ValidationError('至少填写一项内容才能保存');

  return input;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function rowToEntry(row: any): DailyEntry {  return {
    id: row.id,
    date: row.date instanceof Date ? row.date.toISOString().slice(0, 10) : String(row.date).slice(0, 10),
    createdAt: Number(row.created_at),
    updatedAt: Number(row.updated_at),
    mood: row.mood,
    energy: row.energy,
    sleepStart: row.sleep_start ? new Date(row.sleep_start).toISOString() : null,
    sleepEnd: row.sleep_end ? new Date(row.sleep_end).toISOString() : null,
    sleepDuration: row.sleep_duration,
    sleepQuality: row.sleep_quality,
    nightAwakening: row.night_awakening,
    diaryText: row.diary_text,
    notes: row.notes,
  };
}

// ---------- 用药提醒：校验与行映射 ----------

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

/** 校验新建/更新药品输入 */
export function validateMedicationInput(body: unknown): MedicationInput {
  if (typeof body !== 'object' || body == null) throw new ValidationError('请求体必须是 JSON 对象');
  const b = body as Record<string, unknown>;

  const name = typeof b.name === 'string' ? b.name.trim() : '';
  if (name.length === 0) throw new ValidationError('药名不能为空');
  if (name.length > 50) throw new ValidationError('药名不能超过 50 字');

  const color = typeof b.color === 'string' ? b.color.trim() : '';
  if (!/^#[0-9A-Fa-f]{6}$/.test(color)) throw new ValidationError('color 必须是 #RRGGBB 格式');

  const note = typeof b.note === 'string' ? b.note.trim().slice(0, 200) : '';

  const rawReminders = Array.isArray(b.reminders) ? b.reminders : [];
  if (rawReminders.length === 0) throw new ValidationError('至少设置一个提醒时间');
  if (rawReminders.length > 12) throw new ValidationError('每种药最多 12 个提醒');
  const reminders: ReminderInput[] = rawReminders.map((r) => {
    if (typeof r !== 'object' || r == null) throw new ValidationError('提醒规则格式错误');
    const rr = r as Record<string, unknown>;
    const timeOfDay = typeof rr.timeOfDay === 'string' ? rr.timeOfDay : '';
    if (!TIME_RE.test(timeOfDay)) throw new ValidationError('提醒时间必须是 HH:MM 格式');
    const sceneLabel = typeof rr.sceneLabel === 'string' ? rr.sceneLabel.trim().slice(0, 20) : '';
    return { timeOfDay, sceneLabel };
  });

  return { name, color, note, reminders };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function rowToMedication(row: any, reminders: ReminderRule[]): Medication {
  return {
    id: row.id,
    name: row.name,
    color: row.color,
    note: row.note,
    sortOrder: row.sort_order,
    createdAt: Number(row.created_at),
    reminders,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function rowToReminderRule(row: any): ReminderRule {
  return { id: row.id, timeOfDay: String(row.time_of_day).slice(0, 5), sceneLabel: row.scene_label };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function rowToDoseLog(row: any): DoseLog {
  return {
    id: row.id,
    reminderId: row.reminder_id,
    scheduledDate: row.scheduled_date instanceof Date
      ? row.scheduled_date.toISOString().slice(0, 10)
      : String(row.scheduled_date).slice(0, 10),
    scheduledTime: String(row.scheduled_time).slice(0, 5),
    takenAt: Number(row.taken_at),
  };
}
