// MoodTrace 领域常量（等级文案）。
// 视觉常量（颜色、圆角、字体、阴影）统一在 '@/design-system' 的 tokens 里定义。
import { moodScale } from '@/design-system';

/** PRD §4.2.2 情绪颜色：深蓝灰 / 浅蓝 / 浅灰 / 浅绿 / 浅黄 */
export const MOOD_COLORS: readonly (string | null)[] = moodScale;

export const MOOD_LABELS = [null, '非常低落', '有些低落', '平静', '比较愉快', '非常愉快'] as const;
export const MOOD_DESCS = [
  null,
  '明显的负面情绪或低落感',
  '情绪偏低，但仍能正常活动',
  '情绪相对稳定',
  '心情较好，积极感受较多',
  '明显愉悦或兴奋',
] as const;

export const ENERGY_LABELS = [null, '非常疲惫', '比较疲惫', '一般', '精力充足', '精力异常旺盛'] as const;
export const SLEEP_QUALITY_LABELS = [null, '很差', '较差', '一般', '较好', '很好'] as const;

/** 1-5 级 → 百分比，仅用于界面展示（不改变存储数据） */
export function levelToPercent(level: number | null): number | null {
  return level == null ? null : level * 20;
}
