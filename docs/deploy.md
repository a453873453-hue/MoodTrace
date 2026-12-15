# MoodTrace 云端部署指南（练手方案 B：Render + Cloudflare Pages）

> 目标：Express + PostgreSQL 部署到 Render，Expo Web 静态站部署到 Cloudflare Pages。
> 全程免费、免备案，预计 1 小时内跑通。

---

## 第 1 步：把最新代码推到 GitHub

```bash
cd moodtrace-app
git push origin main
```

（需要你的代理处于开启状态。）

## 第 2 步：Render 上创建后端 + 数据库（约 10 分钟）

仓库里已经放好了 `render.yaml`（Blueprint 基础设施即代码），所以不需要手动配环境变量：

1. 打开 https://dashboard.render.com ，用 GitHub 账号登录
2. 左侧 **New → Blueprint**
3. 连接 GitHub，选择 `a453873453-hue/MoodTrace` 仓库
4. Render 会自动识别 `render.yaml`，预览将创建：
   - `moodtrace-backend`（Web 服务，Docker 构建，免费层）
   - `moodtrace-db`（PostgreSQL 16，免费层）
5. 点 **Apply**，等待构建完成（首次约 5–10 分钟）
6. 完成后访问 `https://moodtrace-backend.onrender.com/api/health`，看到 `{"ok":true,...}` 即成功

> 免费层特性（练手够用，正式项目需知）：
> - 15 分钟无请求自动休眠，冷启动 30–60 秒；前端有「后端不可达自动降级本地存储」兜底
> - 免费 PostgreSQL 256MB，**90 天后过期**——届时迁 Neon 免费层即可（改一个环境变量）
> - 之后每次 `git push` 自动重新部署（`autoDeploy: true`）

## 第 3 步：Cloudflare Pages 部署前端（约 10 分钟）

1. 打开 https://dash.cloudflare.com ，注册登录（免费）
2. **Workers & Pages → Create → Pages → Connect to Git**，选择 MoodTrace 仓库
3. 构建设置：
   - Framework preset: **None**
   - Root directory: `moodtrace-app/frontend`
   - Build command: `npm ci && EXPO_PUBLIC_API_URL=https://moodtrace-backend.onrender.com npm run export:web`
   - Build output directory: `dist`
4. 点 **Save and Deploy**，约 3–5 分钟出站

> 注意：`EXPO_PUBLIC_API_URL` 在**构建时**打包进 JS，以后换后端地址需要重新构建（Pages 里 Retry deployment 即可）。

## 第 4 步：全链路验收

1. 打开 Pages 分配的域名（如 `https://moodtrace.pages.dev`）
2. 走一遍：onboarding → 写日记 → 日历页确认数据存在
3. 换浏览器/无痕窗口再确认数据仍在（证明走的是服务器而非本地缓存）

---

## 附：环境变量说明（后端）

| 变量 | 说明 |
|------|------|
| `DATABASE_URL` | 由 render.yaml 自动注入，格式 `postgres://user:pass@host/db` |
| `PORT` | Render 自动注入，应用已适配 |

本地开发继续用 `PGHOST/PGPORT/PGUSER/PGPASSWORD/PGDATABASE`，互不影响。

## 附：数据库过期后迁移到 Neon（预留）

1. Neon（https://neon.tech ）注册 → 创建项目 → 复制连接串（ pooled 模式）
2. Render → moodtrace-backend → Environment → 把 `DATABASE_URL` 换成 Neon 的
3. Render → moodtrace-db → 用 `pg_dump` / Restore 导数据（或直接重来，练手数据无所谓）
