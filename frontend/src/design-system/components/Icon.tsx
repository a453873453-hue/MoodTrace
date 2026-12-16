import React from 'react';
import {
  Activity, ArrowLeft, ArrowRight, Award, Bell, BookOpen, Calendar, CalendarDays, ChartColumn, ChartLine,
  Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Circle, CircleCheck, CircleQuestionMark, Clock,
  Cloud, Download, Droplet, Ellipsis, Eye, EyeOff, FileText, Heart, House, Info, KeyRound, LayoutGrid, List,
  Lock, LogIn, LogOut, Mail, MessageCircle, Minus, Moon, MousePointerClick, NotebookPen, Palette, Pencil, Pill,
  Plus, RefreshCw, Send, Settings, Share, Shield, Sparkles, Star, Stethoscope, Sun, Target, TextCursorInput,
  Trash, TrendingDown, TrendingUp, Type, User, Wind, X, Zap,
  type LucideIcon,
} from 'lucide-react-native';
import { colors, iconStrokeWidth, layout, type ColorToken } from '../tokens';

/**
 * 语义名 → Lucide 图标。新增图标时先在这里登记，页面只使用语义名。
 * 图标清单：https://lucide.dev/icons
 */
export const ICONS = {
  home: House,
  calendar: Calendar,
  calendarDays: CalendarDays,
  pill: Pill,
  stats: ChartColumn,
  chartLine: ChartLine,
  user: User,
  heart: Heart,
  zap: Zap,
  moon: Moon,
  sun: Sun,
  cloud: Cloud,
  droplet: Droplet,
  wind: Wind,
  activity: Activity,
  award: Award,
  sparkles: Sparkles,
  target: Target,
  star: Star,
  trendingUp: TrendingUp,
  trendingDown: TrendingDown,
  check: Check,
  circleCheck: CircleCheck,
  x: X,
  plus: Plus,
  minus: Minus,
  pencil: Pencil,
  trash: Trash,
  bell: Bell,
  lock: Lock,
  mail: Mail,
  send: Send,
  key: KeyRound,
  shield: Shield,
  clock: Clock,
  settings: Settings,
  logOut: LogOut,
  logIn: LogIn,
  eye: Eye,
  eyeOff: EyeOff,
  info: Info,
  help: CircleQuestionMark,
  fileText: FileText,
  book: BookOpen,
  notebook: NotebookPen,
  download: Download,
  share: Share,
  refresh: RefreshCw,
  chevronLeft: ChevronLeft,
  chevronRight: ChevronRight,
  chevronDown: ChevronDown,
  chevronUp: ChevronUp,
  arrowLeft: ArrowLeft,
  arrowRight: ArrowRight,
  ellipsis: Ellipsis,
  list: List,
  palette: Palette,
  type: Type,
  grid: LayoutGrid,
  pointer: MousePointerClick,
  input: TextCursorInput,
  message: MessageCircle,
  stethoscope: Stethoscope,
  circle: Circle,
} as const satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICONS;

export interface IconProps {
  name: IconName;
  size?: number;
  tone?: ColorToken;
  /** 直接指定颜色（优先于 tone） */
  color?: string;
  strokeWidth?: number;
}

/** 细线图标（Lucide）。全 App 图标统一从这里取 */
export function Icon({ name, size = layout.icon, tone = 'ink', color, strokeWidth = iconStrokeWidth }: IconProps) {
  const Component = ICONS[name];
  return <Component size={size} color={color ?? colors[tone]} strokeWidth={strokeWidth} />;
}
