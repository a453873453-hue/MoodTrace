import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MOOD_COLORS, MOOD_LABELS } from '@/theme';
import {
  Avatar, BarChart, BottomSheet, Button, Chip, colors, Dialog, EmptyState, Icon, IconButton, ICONS, LevelSelector, ListRow,
  medicationSwatches, moodScale, radius, Screen, SectionHeader, SegmentedControl, spacing, StatTile, StepChart, Surface, Text,
  TextField, Toggle, TopBar, type IconName,
} from '@/design-system';

const COLOR_TOKENS: (keyof typeof colors)[] = [
  'canvas', 'surface', 'surfaceMuted', 'surfaceSunken', 'ink', 'inkSecondary', 'inkTertiary',
  'accent', 'accentDeep', 'accentSoft', 'positive', 'caution', 'danger', 'divider',
];

const TYPE_VARIANTS = ['display', 'title', 'heading', 'body', 'bodyStrong', 'caption', 'metric', 'label'] as const;

const ICON_NAMES = Object.keys(ICONS) as IconName[];

const SEGMENTS = [
  { value: 'today', label: '今天' },
  { value: 'week', label: '本周' },
  { value: 'month', label: '本月' },
] as const;

/** 设计系统样式指南：产品经理与开发预览组件用，不属于产品功能 */
export default function StyleguideScreen() {
  const router = useRouter();
  const [segment, setSegment] = useState<string>('week');
  const [level, setLevel] = useState<number | null>(3);
  const [toggle, setToggle] = useState(true);
  const [text, setText] = useState('');
  const [dialogVisible, setDialogVisible] = useState(false);
  const [sheetVisible, setSheetVisible] = useState(false);

  return (
    <Screen>
      <TopBar title="样式指南" back={() => router.back()} />

      <Surface style={{ gap: spacing.xs }}>
        <Text variant="heading">MoodTrace 设计系统</Text>
        <Text variant="body" tone="inkSecondary">
          所有页面都由这里的令牌和组件拼装。新增功能时先查本页，缺组件时先扩展设计系统再写页面。详细规则见 docs/DESIGN_SYSTEM.md。
        </Text>
      </Surface>

      {/* 颜色 */}
      <SectionHeader title="颜色" hint="只在 tokens.ts 里定义" />
      <Surface style={{ gap: spacing.sm }}>
        {COLOR_TOKENS.map((token) => (
          <View key={token} style={styles.swatchRow}>
            <View style={[styles.swatch, { backgroundColor: colors[token] }]} />
            <Text variant="body" style={styles.flex}>
              {token}
            </Text>
            <Text variant="caption" tone="inkTertiary">
              {colors[token]}
            </Text>
          </View>
        ))}
        <Text variant="caption" tone="inkSecondary">
          情绪 1-5（数据色）
        </Text>
        <View style={styles.row}>
          {[1, 2, 3, 4, 5].map((i) => (
            <Chip key={i} label={MOOD_LABELS[i] ?? ''} dotColor={moodScale[i] ?? undefined} />
          ))}
        </View>
        <Text variant="caption" tone="inkSecondary">
          药品色板
        </Text>
        <View style={styles.row}>
          {medicationSwatches.map((c) => (
            <View key={c} style={[styles.dot, { backgroundColor: c }]} />
          ))}
        </View>
      </Surface>

      {/* 字体 */}
      <SectionHeader title="字体" />
      <Surface style={{ gap: spacing.md }}>
        {TYPE_VARIANTS.map((variant) => (
          <View key={variant} style={styles.typeRow}>
            <Text variant="caption" tone="inkTertiary" style={styles.typeName}>
              {variant}
            </Text>
            <Text variant={variant}>今天感觉怎么样 72%</Text>
          </View>
        ))}
      </Surface>

      {/* 按钮 */}
      <SectionHeader title="按钮与图标按钮" hint="一个页面最多一个 primary" />
      <Surface style={{ gap: spacing.sm }}>
        <Button label="主按钮" onPress={() => {}} />
        <Button label="次按钮" variant="secondary" onPress={() => {}} />
        <Button label="文字按钮" variant="ghost" onPress={() => {}} />
        <Button label="危险操作" variant="danger" onPress={() => {}} />
        <Button label="禁用" disabled onPress={() => {}} />
        <View style={styles.row}>
          <IconButton icon="chevronLeft" onPress={() => {}} accessibilityLabel="返回" />
          <IconButton icon="plus" tone="accent" onPress={() => {}} accessibilityLabel="添加" />
          <IconButton icon="bell" tone="raised" onPress={() => {}} accessibilityLabel="提醒" />
          <IconButton icon="x" tone="inverse" onPress={() => {}} accessibilityLabel="关闭" style={styles.inverseDemo} />
        </View>
      </Surface>

      {/* 标签与分段 */}
      <SectionHeader title="标签、分段与开关" />
      <Surface style={{ gap: spacing.md }}>
        <View style={styles.row}>
          <Chip label="未选中" />
          <Chip label="选中" selected />
          <Chip label="带图标" icon="moon" />
        </View>
        <SegmentedControl options={SEGMENTS} value={segment} onChange={setSegment} />
        <View style={styles.switchRow}>
          <Text variant="body" style={styles.flex}>
            开关
          </Text>
          <Toggle value={toggle} onValueChange={setToggle} />
        </View>
      </Surface>

      {/* 列表行 */}
      <SectionHeader title="列表行" />
      <Surface padding="none">
        <ListRow title="带图标" subtitle="副标题" icon="moon" value="数值" />
        <ListRow title="可点击" icon="download" chevron onPress={() => {}} />
        <ListRow title="危险操作" icon="trash" danger divider={false} onPress={() => {}} />
      </Surface>

      {/* 输入框 */}
      <SectionHeader title="输入框与评分" />
      <Surface style={{ gap: spacing.md }}>
        <TextField label="普通输入" value={text} onChangeText={setText} placeholder="请输入" />
        <TextField label="错误态" value="" onChangeText={() => {}} placeholder="请输入" error="这里有一条错误提示" />
        <TextField label="多行输入" value="" onChangeText={() => {}} placeholder="写点什么" multiline />
        <TextField label="密码" value="" onChangeText={() => {}} placeholder="请输入密码" secureTextEntry rightIcon="eye" onRightIconPress={() => {}} />
        <LevelSelector labels={MOOD_LABELS} value={level} onChange={setLevel} dotColors={MOOD_COLORS} />
      </Surface>

      {/* 指标与图表 */}
      <SectionHeader title="指标与图表" />
      <View style={styles.tiles}>
        <Surface variant="accent" padding="md" style={styles.tile}>
          <Text variant="label" tone="inkInverseSoft">
            情绪
          </Text>
          <Text variant="title" tone="inkInverse">
            平静
          </Text>
          <Text variant="caption" tone="inkInverseSoft">
            比昨天更好
          </Text>
          <StepChart values={[3, 3, 4, 2, 4, 4, 5]} min={1} max={5} color={colors.inkInverse} labelTone="inkInverseSoft" labels={{ start: '7 天前', end: '今天' }} />
        </Surface>
        <Surface padding="md" style={styles.tile}>
          <Text variant="label" tone="inkSecondary">
            精力
          </Text>
          <Text variant="metric">72%</Text>
          <Text variant="caption" tone="inkSecondary">
            较昨天 +12%
          </Text>
          <BarChart values={[2, 3, null, 4, 3, 5, 4]} highlightIndex={6} labels={{ start: '7 天前', end: '今天' }} />
        </Surface>
      </View>
      <Surface>
        <StatTile label="平均睡眠时长" value="7 小时 20 分钟" caption="最近 30 天" icon="moon" progress={0.72} />
      </Surface>

      {/* 头像、图标 */}
      <SectionHeader title="头像与图标" hint={`${ICON_NAMES.length} 个已登记图标`} />
      <Surface style={{ gap: spacing.md }}>
        <View style={styles.row}>
          <Avatar name="Zara" />
          <Avatar name="小明" size={56} />
          <Avatar />
        </View>
        <View style={styles.iconGrid}>
          {ICON_NAMES.map((name) => (
            <View key={name} style={styles.iconCell}>
              <Icon name={name} size={22} tone="inkSecondary" />
            </View>
          ))}
        </View>
      </Surface>

      {/* 空状态、弹窗 */}
      <SectionHeader title="空状态与弹层" />
      <Surface style={{ gap: spacing.md }}>
        <EmptyState icon="notebook" title="还没有内容" description="这里是一句说明文字。" />
        <Button label="打开弹窗" variant="secondary" onPress={() => setDialogVisible(true)} />
        <Button label="打开底部弹层" variant="secondary" onPress={() => setSheetVisible(true)} />
      </Surface>

      <Dialog
        visible={dialogVisible}
        title="弹窗标题"
        description="这里是一段说明文字。"
        onDismiss={() => setDialogVisible(false)}
        actions={[
          { label: '取消', variant: 'ghost', onPress: () => setDialogVisible(false) },
          { label: '确定', onPress: () => setDialogVisible(false) },
        ]}
      >
        <Text variant="body" tone="inkSecondary">
          弹窗内容区可以放任意组件。
        </Text>
      </Dialog>

      <BottomSheet visible={sheetVisible} onClose={() => setSheetVisible(false)} title="底部弹层">
        <Text variant="body" tone="inkSecondary">
          底部弹层用于编辑表单、选择器等次级任务。
        </Text>
      </BottomSheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.sm },
  swatchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  swatch: { width: 28, height: 28, borderRadius: radius.xs, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.divider },
  dot: { width: 28, height: 28, borderRadius: 14 },
  typeRow: { gap: 2 },
  typeName: { textTransform: 'uppercase', letterSpacing: 1 },
  inverseDemo: { backgroundColor: colors.accent },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  tiles: { flexDirection: 'row', gap: spacing.sm },
  tile: { flex: 1, gap: spacing.xs, minHeight: 200 },
  iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  iconCell: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
