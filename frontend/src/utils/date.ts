// 日期工具（本地时区，Asia/Shanghai 随设备）
export const WEEKDAYS_CN = ['日', '一', '二', '三', '四', '五', '六'];

function pad(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

/** Date -> 本地 YYYY-MM-DD */
export function toDateString(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function todayString(): string {
  return toDateString(new Date());
}

export function parseDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(dateStr: string, days: number): string {
  const d = parseDate(dateStr);
  d.setDate(d.getDate() + days);
  return toDateString(d);
}

/** 2026年12月14日 星期一 */
export function formatCNDate(dateStr: string): string {
  const d = parseDate(dateStr);
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 星期${WEEKDAYS_CN[d.getDay()]}`;
}

/** "HH:mm"（来自 ISO 字符串） */
export function formatTimeHM(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatMinutes(minutes: number | null): string | null {
  if (minutes == null) return null;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} 分钟`;
  return m === 0 ? `${h} 小时` : `${h} 小时 ${m} 分钟`;
}

export interface MonthInfo {
  year: number;
  month: number; // 1-12
}

export function shiftMonth(info: MonthInfo, delta: number): MonthInfo {
  const d = new Date(info.year, info.month - 1 + delta, 1);
  return { year: d.getFullYear(), month: d.getMonth() + 1 };
}

/**
 * 生成月历网格（周一开头）。
 * 返回固定 6 行 × 7 列，元素为 YYYY-MM-DD；当月之外的格子为 null。
 */
export function buildMonthGrid(info: MonthInfo): (string | null)[][] {
  const first = new Date(info.year, info.month - 1, 1);
  const daysInMonth = new Date(info.year, info.month, 0).getDate();
  // JS getDay(): 0=周日 -> 转为周一开头偏移
  const offset = (first.getDay() + 6) % 7;
  const cells: (string | null)[] = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(toDateString(new Date(info.year, info.month - 1, d)));
  }
  while (cells.length % 7 !== 0) cells.push(null);
  while (cells.length < 42) cells.push(null);
  const weeks: (string | null)[][] = [];
  for (let w = 0; w < cells.length / 7; w++) {
    weeks.push(cells.slice(w * 7, w * 7 + 7));
  }
  return weeks;
}
