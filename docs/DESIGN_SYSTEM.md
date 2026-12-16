# MoodTrace 设计系统

> 版本：v1（UI 升级分支 `feat/ui-redesign`）
> 代码位置：`frontend/src/design-system/`
> 面向：产品经理、前端开发、设计

本文件说明 MoodTrace 的视觉规则和组件用法。**新增功能时不需要重新设计界面，按这里的规则用现成组件拼装即可。**

---

## 1. 视觉原则

1. **暖白画布 + 白色卡片**：页面底色是暖白，内容都放在白色大圆角卡片里。
2. **柔和投影分层**：卡片靠大范围、极淡、偏紫的投影浮起来（`boxShadow`）；凹入元素（选中态、图标底、输入框）用 1px 明暗边框模拟软浮雕。
3. **一个强调色**：薰衣草紫是唯一的品牌强调色，只用于主按钮、选中态、强调卡片和图表高亮。
4. **细线图标**：统一使用 Lucide 线性图标（线宽 1.6），放在软浮雕徽标（圆形或圆角方块）里，不裸露。
5. **留白优先**：页面左右边距 24，卡片间距 16，卡片内边距 22；信息少时不要塞满。
6. **少字多图**：能枚举的状态（情绪、精力、睡眠质量）用图标表示，不写文字；图标要能点击解释（弹出 toast）。文案只留必要信息，口语化、短，不写公文腔。
6. **数据色语义稳定**：情绪 1-5 的颜色在日历、图表、标签里必须一致，只在令牌文件里定义。

---

## 2. 目录结构

```
frontend/src/design-system/
  tokens.ts            设计令牌：颜色、渐变、间距、圆角、字体、阴影、动效
  index.ts             统一入口
  components/          基础组件
  （App 内预览页：/styleguide）
docs/DESIGN_SYSTEM.md  本文件
```

页面里只这样引入：

```tsx
import { Screen, Surface, Text, Button, colors, spacing } from '@/design-system';
```

---

## 3. 设计令牌

所有视觉常量只在 `tokens.ts` 定义一次。**页面里不允许写死颜色、字号、圆角、阴影。**

### 3.1 颜色

| 令牌 | 值 | 用途 |
| --- | --- | --- |
| `canvas` | `#F6F5F2` | 页面底色 |
| `surface` | `#FFFFFF` | 卡片 |
| `surfaceMuted` | `#EFEEEB` | 顶部栏、灰色卡片、输入框底、未选中态 |
| `surfaceSunken` | `#E6E5E1` | 进度条轨道、空格 |
| `ink` | `#17171B` | 主文字 |
| `inkSecondary` | `#8B8A91` | 次要文字 |
| `inkTertiary` | `#B4B3B9` | 占位符、刻度 |
| `accent` | `#9A88D2` | 强调色（主按钮、选中） |
| `accentDeep` | `#5B4B92` | 强调表面上的文字 / 图标 |
| `accentSoft` | `#ECE8F8` | 强调色浅底 |
| `positive` / `caution` / `danger` | 绿 / 橙 / 红 | 正向、提醒、危险 |
| `divider` | `#ECEAE6` | 列表分隔线 |
| `overlay` | `rgba(23,23,27,0.4)` | 弹窗遮罩 |

渐变：`gradients.accent`（强调卡片、选中分段）、`gradients.accentStrong`（主按钮，更深以保证白字对比度）、`gradients.accentSoft`（浅渐变）。渐变写在 `backgroundImage` 上，不需要额外依赖。

数据色：`moodScale`（情绪 1-5）、`medicationSwatches`（药品色板）。语义色，不要在页面里覆盖。

### 3.2 圆角

`xs 10` / `sm 14` / `md 20` / `lg 28` / `xl 36` / `pill 999`
卡片默认 `lg`，按钮与输入框 `md`，图标底 `sm`，标签 `pill`。

### 3.3 间距

`xxs 4` / `xs 8` / `sm 12` / `md 16` / `lg 20` / `xl 24` / `xxl 32` / `xxxl 40`
页面左右 `screenPadding 24`，卡片间距 `sectionGap 16`，卡片内边距 `cardPadding 22`。

### 3.4 字体

| 变体 | 字号 / 行高 / 字重 | 用途 |
| --- | --- | --- |
| `display` | 40 / 46 / 300，字距 -0.6 | 页面主标题 |
| `title` | 28 / 34 / 300，字距 -0.3 | 区块大标题 |
| `heading` | 19 / 25 / 600 | 卡片标题 |
| `body` | 15 / 22 / 400 | 正文 |
| `bodyStrong` | 15 / 22 / 600 | 强调正文、按钮文字 |
| `caption` | 13 / 18 / 400 | 辅助说明 |
| `metric` | 34 / 38 / 300 | 大数字 |
| `label` | 11 / 14 / 600，大写，字距 1.2 | 小标签（MOOD / ENERGY） |

字体族当前使用系统默认字体（iOS 苹方 / Android Noto Sans CJK）。若改为内置字体，只改 `tokens.ts` 的 `fontFamily`。

### 3.5 阴影

`shadows.card`（卡片）、`shadows.floating`（底部导航、弹窗）、`shadows.raised`（小型凸起按钮）、`shadows.glow`（强调卡片）、`shadows.inset` / `shadows.insetSoft`（凹入）、`shadows.none`。

投影使用 `boxShadow`（RN 新架构，iOS / Android 都支持）。不要用又黑又硬的阴影：范围要大、透明度要低、颜色偏紫。Android 上 `inset` 内阴影会渲染成方块，所以凹入效果用 1px 边框明暗模拟；渐变卡的内发光用叠加的提亮 / 压暗渐变层实现。

---

## 4. 组件

| 组件 | 用途 | 注意 |
| --- | --- | --- |
| `Text` | 所有文字 | 必须带 `variant`；颜色用 `tone` 令牌 |
| `Icon` | 所有图标 | Lucide 线性图标；在 `Icon.tsx` 的 `ICONS` 里登记语义名 |
| `Surface` | 卡片 / 分组容器 | 变体：`plain` `muted` `sunken` `accent` `accentSoft` |
| `Button` | 按钮 | 一个页面最多一个 `primary` |
| `IconButton` | 图标按钮 | 必须写 `accessibilityLabel` |
| `IconBadge` | 图标底 | 圆形或圆角方块；`soft` / `inset` / `inverse` / `accent` |
| `MoodWave` | 品牌图形 | 情绪波纹 + 五个情绪色点；只做装饰，用在登录 / 引导 / 隐私页 |
| `MoodFace` | 情绪表情 | 1-5 级线稿；分布、图例、详情里代替文字标签 |
| `LevelBars` | 等级条 | 五根递增柱，表示精力等强度型指标 |
| `MoonPhase` | 月相 | 月牙到满月，表示睡眠质量 |
| `ToastProvider` / `useToast` | 轻提示 | 图标需要解释时 `toast.show('说明')`；在根布局包一层 |
| `Chip` | 标签、筛选项 | 可点击或纯展示 |
| `SegmentedControl` | 2-3 项切换 | 选中项为渐变胶囊，无底轨 |
| `ListRow` | 设置 / 详情行 | 最后一行 `divider={false}` |
| `SectionHeader` | 区块标题 | 可带右侧动作 |
| `Screen` | 页面容器 | 负责安全区、边距、滚动；内容不足一屏要居中时用 `center` |
| `TopBar` | 悬浮顶部栏 | 左返回 / 中标题 / 右内容 |
| `TabBar` | 悬浮底部导航 | 传给 expo-router `<Tabs tabBar={...}>` |
| `TextField` | 输入框 | 错误信息用 `error` |
| `Dialog` | 居中弹窗 | 强制确认时 `dismissible={false}` |
| `EmptyState` | 空状态 | 图标 + 一句话 + 可选操作 |
| `StatTile` | 指标块 | 标签 + 数值 + 说明 |
| `BarChart` | 迷你柱状图 | 细线柱，纯 View 实现 |
| `StepChart` | 阶梯折线图 | 1-5 级数据走势；无数据的日期断开不补值 |
| `LevelSelector` | 1-5 级评分 | 再次点击已选项可清空 |
| `BottomSheet` | 底部弹层 | 编辑表单等次级任务 |
| `Toggle` | 开关 | 统一强调色 |
| `Avatar` | 头像 | 无图片时显示首字符 |

### 4.1 页面模板

```tsx
export default function ExampleScreen() {
  return (
    <Screen bottomInset={110}>
      <TopBar title="页面标题" back={() => router.back()} />
      <SectionHeader title="区块" hint="说明文字" />
      <Surface>
        <Text variant="heading">卡片标题</Text>
        <Text variant="caption" tone="inkSecondary">辅助说明</Text>
      </Surface>
      <Button label="主操作" onPress={...} />
    </Screen>
  );
}
```

---

## 5. 新增功能时怎么做

1. **先查组件表**：现有组件能拼出来就直接用，不要新写样式。
2. **按页面模板搭**：顶部栏 → 区块标题 → 卡片 → 主按钮。
3. **缺组件时**：先在 `design-system/components/` 里新增通用组件并在本文件登记，再在页面里使用。不要把一次性样式塞进页面。
4. **需要新颜色 / 字号时**：先确认是否真的需要；确实需要就加到 `tokens.ts`，不要在页面里写死。
5. **不改动既有功能**：UI 改造不改变数据流、接口和交互逻辑。

### Do / Don't

| Do | Don't |
| --- | --- |
| 用 `Text`、`Surface`、`Button` 等设计系统组件 | 用裸 `View` + `StyleSheet` 手写卡片 |
| 颜色、字号、圆角引用令牌 | 页面里写 `#xxxxxx`、`fontSize: 17` |
| 一个页面一个主按钮 | 多个 `primary` 按钮抢焦点 |
| 强调色只用于关键位置 | 大面积使用强调色 |
| 危险操作二次确认 | 删除类操作一点即执行 |

---

## 6. 变更规则

- 令牌或组件的改动属于全局视觉变更：改完同步更新本文件，并在 PR 里说明影响到的页面。
- 页面级的小改动（文案、布局顺序）不需要改设计系统。
- 视觉参考稿由前端视觉负责人维护；风格有争议时以参考稿为准。
- 在 App 内打开 `/styleguide`（或「我的 → 设计系统预览」）可查看全部令牌与组件的实时效果。
