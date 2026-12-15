// MoodTrace 主题与常量（Minimalist 风格）
export const colors = {
  bg: '#FAFAF8',
  card: '#FFFFFF',
  text: '#2B2B2B',
  subtext: '#8A8A8A',
  border: '#ECEAE6',
  primary: '#5F7A6A',
  primarySoft: '#EAF1ED',
  danger: '#B4564E',
  dangerSoft: '#F7ECEA',
};

export const radius = { card: 16, chip: 20, small: 10 };

// PRD §4.2.2 情绪颜色：深蓝灰 / 浅蓝 / 浅灰 / 浅绿 / 浅黄
export const MOOD_COLORS: (string | null)[] = [
  null,
  '#5C6B8A',
  '#9BB8D3',
  '#C9CBCF',
  '#A8D5BA',
  '#F2E2A0',
];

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
