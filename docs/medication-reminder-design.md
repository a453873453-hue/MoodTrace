# 用药提醒功能设计稿（V1，待确认后实施）

## 已确认的决策（2026-12-15 与子爵确认）

1. 通知权限未开启时，展示温和提示条：**「希望得到按时提醒？点击这里跳转设置」**，不写严肃告警文案。
2. 错过提醒不反复推送，仅在卡片上标记「漏服」。
3. 当天全部打卡完成后，日记页给一条温和的小成就提示。
4. 药品、提醒规则、打卡记录全部走云端/本地双通道（复用现有 probeBackend 机制），无异议。

## 一、功能结构

- **药品（Medication）**：名称、颜色（预置 6 色色板，沿用情绪色系风格）、备注（剂量，如"半片"）、打卡模式开关（全局一个）。
- **提醒规则（Reminder）**：每条药品挂 1~N 个提醒，每个提醒 = 时间（HH:MM）+ 场景标签（早饭后/午饭后/晚饭后/睡前/自定义）。
- **打卡（DoseLog）**：提醒触发后用户在通知或 App 内点「已服用」，生成一条记录。打卡模式关闭时纯提醒，不写记录。

## 二、数据模型

### 后端（PostgreSQL 新增两张表，backend/src/schema.ts）

```sql
medications (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  color       text not null,           -- 预置色板 hex
  note        text not null default '', -- 剂量备注
  sort_order  int not null default 0,
  created_at  timestamptz not null default now()
);

medication_reminders (
  id            uuid primary key default gen_random_uuid(),
  medication_id uuid not null references medications(id) on delete cascade,
  time_of_day   time not null,          -- HH:MM:SS，存 UTC 或本地由实现定
  scene_label   text not null default '' -- 早饭后/午饭后/晚饭后/睡前/自定义文本
);

dose_logs (
  id              uuid primary key default gen_random_uuid(),
  reminder_id     uuid not null references medication_reminders(id) on delete cascade,
  scheduled_date  date not null,        -- 计划服用的那一天
  scheduled_time  time not null,
  taken_at        timestamptz not null default now()
);
```

唯一约束：`(reminder_id, scheduled_date)` —— 一天一次，重复打卡幂等（直接覆盖 taken_at 或忽略，取覆盖）。

### 前端（src/data/types.ts 扩展）

```ts
export interface Medication { id: string; name: string; color: string; note: string; sortOrder: number; createdAt: number; reminders: ReminderRule[]; }
export interface ReminderRule { id: string; timeOfDay: string; sceneLabel: string; }
export interface DoseLog { id: string; reminderId: string; scheduledDate: string; scheduledTime: string; takenAt: number; }
```

Store 接口仿照现有 `EntryStore`：`MedicationStore`（list/create/update/delete）+ `DoseLogStore`（listByDate/take）。本地实现落 AsyncStorage，远端实现走 `/api/medications`、`/api/dose-logs`。

### 后端 API（backend/src/routes 风格沿用现有 entries）

- `GET /api/medications` — 药品+提醒规则树
- `POST /api/medications`、`PUT /api/medications/:id`、`DELETE /api/medications/:id`
- `POST /api/dose-logs` `{ reminderId, scheduledDate, scheduledTime }` — 打卡（幂等）
- `GET /api/dose-logs?from=&to=` — 区间查询（成就判定和漏服统计用）

## 三、通知方案

- 用 `expo-notifications` **本地计划通知**，按「每天 HH:MM」日历规则循环触发，不需要推送服务器、不需要 FCM，断网可用。
- 调度时机：药品/提醒规则增删改后重建该药品的全部调度；App 启动时全量核对一次（防止通知被系统清掉）。
- 通知内容：`💊 {药名} — {场景标签}`，Android 通道 `medication-reminders`。
- 通知点击 → deep link 打开用药页并高亮该药品。
- 实现前必查 SDK 54 文档确认两点：① Android 重启后计划通知是否自动恢复（不行则加 BOOT_COMPLETED 监听在启动时重建）；② 精确闹钟权限（Android 12+ `SCHEDULE_EXACT_ALARM`）在 expo-notifications 的处理方式。

## 四、页面与交互

### 新增「用药」Tab（(tabs)/medications.tsx）

- 顶部：打卡模式开关（说明文案：「打开后，可以记录每次服药，不打断你只提醒」）。
- 药品卡片列表（按当天最近一次提醒时间排序）：
  - 色条 + 药名 + 剂量备注
  - 今日提醒行：`08:30 早饭后  ✅已服用 / ⬜未服用 / ⚪未到时间`
  - 已过期未打卡 → 该行标灰显示「漏服」
- 卡片点「已服用」→ 写 dose_log → 行状态即时刷新。
- 右上角 + 新建药品；长按卡片进入编辑（名称/颜色/备注/提醒规则增删改）。

### 通知权限提示条

- 进入用药页时检测权限；未开启则在列表顶部显示：**「希望得到按时提醒？点击这里跳转设置」**，点击 `Linking.openSettings()`。不弹模态、不遮内容。

### 小成就（决策 3）

- 当天全部提醒打卡完成时，在日记首页（(tabs)/index.tsx 顶部）显示一条温和提示，如：「今天的药都按时吃完了，给自己一点肯定 🌿」，次日自动消失。判定逻辑：当天计划提醒数 > 0 且 dose_logs 全覆盖。不做弹窗打断。

### 日历联动（本期不做，留作后续增强）

- 日记日历格叠加用药圆点；周报统计里加「服药依从率」。本期先不做，避免范围膨胀。

## 五、边界情况

- **时区**：提醒按手机本地时间调度（expo-notifications 日历触发用本地时区）；`scheduled_date` 用本地日期字符串，打卡幂等键避免重复。
- **跨天打开 App**：打开时按当前日期重新拉取 dose_logs，漏服状态实时计算（过去时刻且无记录 = 漏服），不需要后台任务。
- **修改提醒时间**：旧调度全部取消重建，今天的已打卡记录不受影响（按 reminder_id+date 幂等）。
- **删除药品**：级联删除提醒和打卡记录（数据库 on delete cascade），已发出的未来通知在下次启动核对时清掉。
- **后端不可达**：沿用现有降级，本地 AsyncStorage 存全部数据，通知调度依赖本地数据，不受影响。

## 六、实施顺序

1. 后端：schema + 路由 + 冒烟测试（curl 验证 CRUD 与幂等打卡）
2. 前端数据层：types → local/remote store → AppContext 挂载
3. 用药页 UI + 编辑流程
4. 通知调度模块 + 权限提示条
5. 小成就提示
6. `npx tsc --noEmit` + lint，EAS 构建 APK 交付

## 七、本期明确不做

- 漏服反复提醒/补推送
- 日历圆点、依从率统计
- 药量库存倒计时、多人用药
- 用药与情绪记录的关联分析
