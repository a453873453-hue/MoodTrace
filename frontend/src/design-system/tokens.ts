/**
 * MoodTrace 设计系统 · 设计令牌（Design Tokens）
 *
 * 所有视觉常量只在这里定义一次。页面与组件只允许引用令牌，
 * 不允许在业务代码里写死颜色、字号、圆角或阴影。
 * 调整视觉风格 = 修改本文件，不改页面。
 *
 * 视觉基调（参考设计稿）：暖白画布、白色大圆角卡片、极淡投影、
 * 薰衣草紫作为唯一强调色、细线图标、留白充足。
 */
import type { TextStyle, ViewStyle } from 'react-native';

// ---------- 颜色 ----------
export const colors = {
  /** 页面画布 */
  canvas: '#F5F4F0',
  /** 卡片等主表面 */
  surface: '#FFFFFF',
  /** 次级表面（图标底、输入框底、未选中态） */
  surfaceMuted: '#EFEEEA',
  /** 下沉表面（进度条轨道、日历空格） */
  surfaceSunken: '#E7E6E1',

  /** 主文字 */
  ink: '#1F1E24',
  /** 次要文字 */
  inkSecondary: '#77757F',
  /** 三级文字、占位符 */
  inkTertiary: '#A8A6AE',
  /** 深色/强调表面上的文字 */
  inkInverse: '#FFFFFF',
  /** 深色/强调表面上的次要文字 */
  inkInverseSoft: 'rgba(255,255,255,0.78)',
  /** 深色/强调表面上的图标底 */
  inverseMuted: 'rgba(255,255,255,0.22)',

  /** 强调色（唯一品牌色） */
  accent: '#9482CC',
  /** 强调表面上的文字与图标 */
  accentDeep: '#5B4B92',
  /** 强调色的浅底 */
  accentSoft: '#ECE8F8',

  /** 正向 / 上升 */
  positive: '#4E9F7B',
  positiveSoft: '#E4F1EA',
  /** 提醒 / 偏高 */
  caution: '#D98B6C',
  cautionSoft: '#F8ECE5',
  /** 危险 / 删除 */
  danger: '#C4554D',
  dangerSoft: '#F8E9E7',

  /** 分隔线 */
  divider: '#ECEAE5',
  /** 弹窗遮罩 */
  overlay: 'rgba(31,30,36,0.42)',
} as const;

export type ColorToken = keyof typeof colors;

/** 渐变（CSS 语法，写在 View 的 backgroundImage 上；无需额外依赖） */
export const gradients = {
  /** 强调卡片：情绪卡、洞察横幅、选中分段 */
  accent: 'linear-gradient(135deg, #CDBFEC 0%, #A895DA 100%)',
  /** 更浅的强调渐变 */
  accentSoft: 'linear-gradient(135deg, #E6E0F6 0%, #D5CBEF 100%)',
} as const;

// ---------- 数据色：情绪 1-5（语义色，日历 / 图表 / 色点共用） ----------
// 取值沿用 PRD 定义；如需替换为紫色系，先改这里，不要在页面里覆盖。
export const moodScale: readonly (string | null)[] = [
  null,
  '#5C6B8A',
  '#9BB8D3',
  '#C9CBCF',
  '#A8D5BA',
  '#F2E2A0',
];

/** 药品色板（与情绪色同饱和度体系） */
export const medicationSwatches = ['#5C6B8A', '#7FA8C9', '#A8D5BA', '#F2E2A0', '#E8A87C', '#C9A0C3'] as const;

/** 图标线宽（Lucide strokeWidth） */
export const iconStrokeWidth = 1.75;

// ---------- 间距 ----------
export const spacing = { xxs: 4, xs: 8, sm: 12, md: 16, lg: 20, xl: 24, xxl: 32, xxxl: 40 } as const;
export type SpacingToken = keyof typeof spacing;

// ---------- 圆角 ----------
export const radius = { xs: 10, sm: 14, md: 20, lg: 28, xl: 36, pill: 999 } as const;
export type RadiusToken = keyof typeof radius;

// ---------- 尺寸 ----------
export const layout = {
  /** 页面左右安全边距 */
  screenPadding: 20,
  /** 卡片之间的纵向间距 */
  sectionGap: 16,
  /** 卡片内边距 */
  cardPadding: 20,
  topBarHeight: 64,
  tabBarHeight: 72,
  /** 最小可点击区域 */
  minTouch: 44,
  iconSmall: 18,
  icon: 22,
  iconLarge: 28,
  avatar: 44,
} as const;

// ---------- 字体 ----------
/**
 * 字体族：留空 = 使用系统默认字体（iOS: PingFang SC / Android: Noto Sans CJK）。
 * 若决定内置字体，只改这里。
 */
export const fontFamily: string | undefined = undefined;

export const typography = {
  /** 页面主标题（"Hey, Zara"） */
  display: { fontSize: 34, lineHeight: 40, fontWeight: '400' },
  /** 区块大标题 */
  title: { fontSize: 26, lineHeight: 32, fontWeight: '500' },
  /** 卡片标题 */
  heading: { fontSize: 20, lineHeight: 26, fontWeight: '600' },
  /** 正文 */
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' },
  /** 强调正文 */
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '600' },
  /** 辅助说明 */
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  /** 大数字（72%） */
  metric: { fontSize: 32, lineHeight: 36, fontWeight: '500' },
  /** 小号大写标签（MOOD / ENERGY） */
  label: { fontSize: 11, lineHeight: 14, fontWeight: '600', letterSpacing: 1.2, textTransform: 'uppercase' },
} as const satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;

export function textStyle(variant: TypographyVariant): TextStyle {
  return { ...typography[variant], fontFamily };
}

// ---------- 阴影 ----------
/** 只用极淡的投影分层，不使用描边 */
export const shadows = {
  none: {} as ViewStyle,
  /** 卡片 */
  card: {
    shadowColor: '#3B2F5E',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 20,
    elevation: 2,
  },
  /** 悬浮层：底部导航、顶部栏按钮、弹窗 */
  floating: {
    shadowColor: '#3B2F5E',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.1,
    shadowRadius: 28,
    elevation: 8,
  },
} as const satisfies Record<string, ViewStyle>;
export type ShadowToken = keyof typeof shadows;

// ---------- 动效 ----------
export const motion = {
  fast: 150,
  normal: 220,
  slow: 320,
} as const;
