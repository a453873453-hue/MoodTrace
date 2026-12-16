/**
 * MoodTrace 设计系统 · 设计令牌（Design Tokens）
 *
 * 所有视觉常量只在这里定义一次。页面与组件只允许引用令牌，
 * 不允许在业务代码里写死颜色、字号、圆角或阴影。
 * 调整视觉风格 = 修改本文件，不改页面。
 *
 * 视觉基调（参考设计稿）：暖白画布、白色大圆角卡片、柔和的大范围投影、
 * 软浮雕（neumorphic）内阴影、薰衣草紫作为唯一强调色、细线图标、细而轻的大字号。
 */
import type { TextStyle, ViewStyle } from 'react-native';

// ---------- 颜色 ----------
export const colors = {
  /** 页面画布 */
  canvas: '#F6F5F2',
  /** 卡片等主表面 */
  surface: '#FFFFFF',
  /** 次级表面（顶部栏、灰色卡片、输入框底、未选中态） */
  surfaceMuted: '#EFEEEB',
  /** 下沉表面（进度条轨道、日历空格） */
  surfaceSunken: '#E6E5E1',

  /** 主文字 */
  ink: '#17171B',
  /** 次要文字 */
  inkSecondary: '#8B8A91',
  /** 三级文字、占位符 */
  inkTertiary: '#B4B3B9',
  /** 深色/强调表面上的文字 */
  inkInverse: '#FFFFFF',
  /** 深色/强调表面上的次要文字 */
  inkInverseSoft: 'rgba(255,255,255,0.74)',
  /** 深色/强调表面上的图标底 */
  inverseMuted: 'rgba(255,255,255,0.2)',

  /** 强调色（唯一品牌色） */
  accent: '#9A88D2',
  /** 主按钮等需要白字可读性的强调色 */
  accentStrong: '#826EC4',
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
  divider: '#ECEAE6',
  /** 弹窗遮罩 */
  overlay: 'rgba(23,23,27,0.4)',
} as const;

export type ColorToken = keyof typeof colors;

/** 渐变（CSS 语法，写在 View 的 backgroundImage 上；无需额外依赖） */
export const gradients = {
  /** 强调卡片：情绪卡、洞察横幅、选中分段 */
  accent: 'linear-gradient(145deg, #D2C6EC 0%, #BFAFE0 52%, #AE9CD8 100%)',
  /** 更浅的强调渐变 */
  accentSoft: 'linear-gradient(145deg, #E8E2F7 0%, #D8CEF0 100%)',
  /** 叠在强调渐变上的提亮层（左上） */
  accentHighlight: 'linear-gradient(155deg, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0.08) 38%, rgba(255,255,255,0) 62%)',
  /** 主按钮：更深的强调渐变，保证白字对比度 */
  accentStrong: 'linear-gradient(145deg, #8F7CCB 0%, #7B67BE 100%)',
  /** 叠在强调渐变上的压暗层（右下） */
  accentShade: 'linear-gradient(335deg, rgba(92, 70, 160, 0.22) 0%, rgba(92, 70, 160, 0.06) 40%, rgba(92, 70, 160, 0) 66%)',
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

// ---------- 间距 ----------
export const spacing = { xxs: 4, xs: 8, sm: 12, md: 16, lg: 20, xl: 24, xxl: 32, xxxl: 40 } as const;
export type SpacingToken = keyof typeof spacing;

// ---------- 圆角 ----------
export const radius = { xs: 10, sm: 14, md: 20, lg: 28, xl: 36, pill: 999 } as const;
export type RadiusToken = keyof typeof radius;

// ---------- 尺寸 ----------
export const layout = {
  /** 页面左右安全边距 */
  screenPadding: 24,
  /** 卡片之间的纵向间距 */
  sectionGap: 16,
  /** 卡片内边距 */
  cardPadding: 22,
  topBarHeight: 72,
  tabBarHeight: 76,
  /** 最小可点击区域 */
  minTouch: 44,
  iconSmall: 18,
  icon: 22,
  iconLarge: 28,
  avatar: 52,
} as const;

/** 图标线宽（Lucide strokeWidth） */
export const iconStrokeWidth = 1.6;

// ---------- 字体 ----------
/**
 * 字体族：留空 = 使用系统默认字体（iOS: PingFang SC / Android: Noto Sans CJK）。
 * 若决定内置字体，只改这里。
 */
export const fontFamily: string | undefined = undefined;

export const typography = {
  /** 页面主标题（"Hey, Zara"）：细、紧、很大 */
  display: { fontSize: 40, lineHeight: 46, fontWeight: '300', letterSpacing: -0.6 },
  /** 区块大标题 */
  title: { fontSize: 28, lineHeight: 34, fontWeight: '300', letterSpacing: -0.3 },
  /** 卡片标题 */
  heading: { fontSize: 19, lineHeight: 25, fontWeight: '600' },
  /** 正文 */
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' },
  /** 强调正文 */
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '600' },
  /** 辅助说明 */
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  /** 大数字（72%） */
  metric: { fontSize: 34, lineHeight: 38, fontWeight: '300', letterSpacing: -0.5 },
  /** 小号大写标签（MOOD / ENERGY） */
  label: { fontSize: 11, lineHeight: 14, fontWeight: '600', letterSpacing: 1.2, textTransform: 'uppercase' },
} as const satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;

export function textStyle(variant: TypographyVariant): TextStyle {
  return { ...typography[variant], fontFamily };
}

// ---------- 阴影（软浮雕） ----------
/**
 * 使用 boxShadow（RN 0.77+ 新架构，iOS / Android 都支持）。
 * 投影要"大、淡、偏紫"，不要又黑又硬；inset 用于内阴影。
 */
const shadowColor = 'rgba(46, 36, 80, 0.07)';

export const shadows = {
  none: {} as ViewStyle,
  /** 卡片：范围大、透明度低 */
  card: { boxShadow: `0px 12px 32px ${shadowColor}` },
  /** 悬浮层：底部导航、弹窗 */
  floating: { boxShadow: '0px 18px 48px rgba(46, 36, 80, 0.12)' },
  /** 小型凸起：顶部栏按钮、卡片内的白色按钮 */
  raised: { boxShadow: '0px 6px 16px rgba(46, 36, 80, 0.08)' },
  /**
   * 凹入：选中态、图标底、输入框。
   * Android 上 inset boxShadow 会渲染成方块，所以用 1px 边框明暗模拟：左上偏暗、右下偏亮。
   */
  inset: {
    borderWidth: 1,
    borderTopColor: 'rgba(46, 36, 80, 0.09)',
    borderLeftColor: 'rgba(46, 36, 80, 0.06)',
    borderBottomColor: 'rgba(255, 255, 255, 0.9)',
    borderRightColor: 'rgba(255, 255, 255, 0.9)',
  },
  /** 凹入（统一边框色）：Android 上四边异色边框在部分圆角元素上会渲染成直角，改用统一色 */
  insetSoft: { borderWidth: 1, borderColor: 'rgba(46, 36, 80, 0.06)' },
  /** 强调卡片：紫色外投影（内发光由 Surface 内的叠加层实现） */
  glow: { boxShadow: '0px 14px 30px rgba(130, 110, 190, 0.3)' },
} as const satisfies Record<string, ViewStyle>;
export type ShadowToken = keyof typeof shadows;

// ---------- 动效 ----------
export const motion = {
  fast: 150,
  normal: 220,
  slow: 320,
} as const;
