// 数据结构（PRD §7）
export interface DailyEntry {
  id: string;
  /** 记录所属日期 YYYY-MM-DD */
  date: string;
  /** 创建时间（epoch ms），修改不改变 */
  createdAt: number;
  updatedAt: number;
  /** 情绪评分 1-5，可为空 */
  mood: number | null;
  /** 精力评分 1-5，可为空 */
  energy: number | null;
  /** 入睡时间 ISO，可为空 */
  sleepStart: string | null;
  /** 起床时间 ISO，可为空 */
  sleepEnd: string | null;
  /** 睡眠分钟数，可为空 */
  sleepDuration: number | null;
  /** 睡眠质量 1-5，可为空 */
  sleepQuality: number | null;
  /** 是否夜间醒来 */
  nightAwakening: boolean | null;
  /** 日记正文 */
  diaryText: string;
  /** 补充备注 */
  notes: string;
}

export interface Profile {
  id: string;
  nickname: string;
  createdAt: number;
  theme: 'light';
  /** 是否已完成首次引导 */
  onboarded: boolean;
}

/** 新建/编辑记录时表单层使用的输入结构 */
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
