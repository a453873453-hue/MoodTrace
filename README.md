# MoodTrace

心情与健康状态追踪 App —— 帮助心理健康问题患者持续记录自身状态，为复诊提供准确、连续的个人状态信息。

## 技术栈

- 前端：React Native + Expo（TypeScript，Expo Router）
- 后端：Express（TypeScript）
- 数据库：PostgreSQL

## 目录结构

```
frontend/   Expo 前端（src/app 为路由页面，src/data 为数据层）
backend/    Express REST API（src/routes 为接口，src/db.ts 为建表与连接）
docs/       产品需求文档（PRD）
```

## 本地运行

```bash
# 后端（需要本机 PostgreSQL，默认 postgres:postgres@127.0.0.1:5432，自动建库 moodtrace）
cd backend && npm install && npm run dev   # http://127.0.0.1:4000

# 前端（启动时自动探测后端，不可达则降级为本机存储）
cd frontend && npm install && npm run dev  # Expo Web 预览
```

数据库连接可用环境变量覆盖：`PGHOST` / `PGPORT` / `PGUSER` / `PGPASSWORD` / `PGDATABASE`。

## API

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/health` | 健康检查 |
| GET | `/api/entries?from=&to=` | 记录列表（可选日期范围） |
| GET | `/api/entries/:id` | 单条记录 |
| POST | `/api/entries` | 新建记录（至少一项有内容） |
| PUT | `/api/entries/:id` | 更新记录（createdAt 不变） |
| DELETE | `/api/entries/:id` | 删除记录 |
| DELETE | `/api/entries` | 清空全部记录 |
| GET / PUT | `/api/profile` | 个人信息读取 / 保存 |

## 说明

- 本应用仅提供个人状态记录与数据整理功能，不提供医学诊断或治疗建议。
- 早期原生（Kotlin + Compose）版本见 `archive/native-kotlin` 分支。
