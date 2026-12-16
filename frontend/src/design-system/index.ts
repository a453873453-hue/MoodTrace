/**
 * MoodTrace 设计系统入口
 * 页面统一从 '@/design-system' 引入组件与令牌。
 * 规则见 docs/DESIGN_SYSTEM.md。
 */
export * from './tokens';

export { Text, type DsTextProps } from './components/Text';
export { Icon, ICONS, type IconName, type IconProps } from './components/Icon';
export { Surface, type SurfaceProps, type SurfaceVariant } from './components/Surface';
export { Button, type ButtonProps, type ButtonVariant, type ButtonSize } from './components/Button';
export { IconButton, type IconButtonProps, type IconButtonTone } from './components/IconButton';
export { IconBadge, type IconBadgeProps, type IconBadgeTone } from './components/IconBadge';
export { MoodWave, type MoodWaveProps } from './components/MoodWave';
export { MoodFace, type MoodFaceProps } from './components/MoodFace';
export { LevelBars, type LevelBarsProps } from './components/LevelBars';
export { MoonPhase, type MoonPhaseProps } from './components/MoonPhase';
export { ToastProvider, useToast } from './components/Toast';
export { Chip, type ChipProps } from './components/Chip';
export { SegmentedControl, type SegmentedControlProps, type SegmentOption } from './components/SegmentedControl';
export { ListRow, type ListRowProps } from './components/ListRow';
export { SectionHeader, type SectionHeaderProps } from './components/SectionHeader';
export { Screen, type ScreenProps } from './components/Screen';
export { TopBar, type TopBarProps } from './components/TopBar';
export { TabBar, type TabBarProps, type TabBarItemConfig } from './components/TabBar';
export { TextField, type TextFieldProps } from './components/TextField';
export { Dialog, type DialogProps, type DialogAction } from './components/Dialog';
export { EmptyState, type EmptyStateProps } from './components/EmptyState';
export { StatTile, type StatTileProps } from './components/StatTile';
export { BarChart, type BarChartProps } from './components/BarChart';
export { Avatar, type AvatarProps } from './components/Avatar';
export { StepChart, type StepChartProps } from './components/StepChart';
export { LevelSelector, type LevelSelectorProps } from './components/LevelSelector';
export { BottomSheet, type BottomSheetProps } from './components/BottomSheet';
export { Toggle, type ToggleProps } from './components/Toggle';
