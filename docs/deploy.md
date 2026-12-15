# MoodTrace 云端部署指南（Cloudflare 全免费栈）

> 最后更新：2026-12-15。早期基于 Render 的方案已废弃，本文档为当前唯一有效版本。

## 架构总览

| 层 | 服务 | 地址 |
|---|---|---|
| 前端 (Expo Web 静态包) | Cloudflare Pages | https://moodtrace-web.pages.dev |
| 后端 API (Hono) | Cloudflare Workers | https://moodtrace-api.moodtrace.workers.dev |
| 数据库 (PostgreSQL) | Neon 免费层（新加坡区） | 项目 `young-recipe-80695378` |

后端同一份代码双端运行：
- `src/index.ts` — Node 入口（本地开发，`@hono/node-server` + `pg`）
- `src/worker.ts` — Cloudflare Workers 入口（线上，`@neondatabase/serverless`）

## 账号归属

- **Cloudflare**：a453873453@gmail.com，Account ID `59060ee6e92c1048ab4c88bf54678f9b`，OAuth 授权（无密码）。
- **Neon**：组织 MoodTrace。连接串存于 `backend/.dev.vars`（已被 gitignore，**切勿提交**），同时以 `DATABASE_URL` secret 注入 Worker。
- **GitHub**：https://github.com/a453873453-hue/MoodTrace

## 免费层限制

- Neon：0.5 GB 存储，计算按月有免费小时额度（约 191 h/月），闲置库自动休眠，冷启动约 1 s。
- Cloudflare Workers：10 万次请求/天。
- Cloudflare Pages：无限静态请求，带宽免费。

## 后端：部署与更新

工具链注意：本机 Kimi 自带的 node 是 Electron shim，会让 wrangler 参数解析报错。一律使用独立 Node：

```bash
NODE=../../toolchain/node/node.exe   # 相对 moodtrace-app/backend
```

```bash
# 首次部署（已完成）
$NODE node_modules/wrangler/bin/wrangler.js deploy

# 更新 DATABASE_URL secret
printf '%s' "<连接串>" | $NODE node_modules/wrangler/bin/wrangler.js secret put DATABASE_URL

# 本地开发（Node 模式，连本地 PG 或 Neon 均可，读 .dev.vars）
npm run dev

# 本地模拟 Workers 运行时（读 .dev.vars）
npm run dev:worker

# 类型检查
npm run typecheck
```

健康检查：`curl https://moodtrace-api.moodtrace.workers.dev/api/health`

## 前端：构建与部署

```bash
cd moodtrace-app/frontend

# 构建（线上 API 地址在构建时经 EXPO_PUBLIC_API_URL 注入）
EXPO_PUBLIC_API_URL="https://moodtrace-api.moodtrace.workers.dev" npm run export:web

# 上传到 Pages（项目 moodtrace-web 已创建）
../backend/node_modules/.bin/  # 见下，用 toolchain node 调 wrangler
```

实际命令（Git Bash）：

```bash
export PATH="/d/KimiData/kimi/tasks/2026-12-05/16-24-12-3707c32c/toolchain/node:$PATH"
EXPO_PUBLIC_API_URL="https://moodtrace-api.moodtrace.workers.dev" ./node_modules/.bin/expo export --platform web
../../toolchain/node/node.exe ../backend/node_modules/wrangler/bin/wrangler.js pages deploy dist --project-name=moodtrace-web --branch=main
```

## 已知限制

1. **本机网络访问**：`*.workers.dev` / `*.pages.dev` 在本机直连网络下被重置；需走 Karing 代理（3065/3067 端口）或用蜂窝网络访问。后续若需国内直连，可购买域名并绑定自定义域（无需备案，因托管在境外）。
2. **日期时区**：`DATE` 列按 UTC 午夜存储，本地时区展示时可能偏差一天；待统一改为 `TIMESTAMPTZ` 或应用层换算。
3. Pages 当前为**直接上传**模式（非 Git 自动构建），前端更新需手动重新执行构建+上传。

## 下一步（待办）

- 埋点与运营数据平台（已立项，未动工）。

## 附录：EAS 云构建 APK（2026-12-15 已跑通）

> 结论：**本机 Windows 无法完成新架构 C++ 编译**——RN 0.82+ 仅支持新架构，
> Codegen 镜像路径在任何盘符下都会超过 260 字符上限，而 CMAKE_OBJECT_PATH_MAX
> 对 Ninja 生成器不生效、开长路径需管理员权限。因此 APK 一律走 EAS 云构建。

- Expo 账号：`a453873453`（Google 登录，a453873453@gmail.com），组织 `moodtrace`
- EAS 项目：`@a453873453/moodtrace`（projectId 在 app.json `extra.eas`）
- CLI 认证：expo.dev → Access tokens → 个人访问令牌，经 `EXPO_TOKEN` 环境变量使用
- 构建命令（在 `frontend/` 下，用 toolchain 独立 node 跑 eas）：

```bash
EXPO_TOKEN=<token> ../../toolchain/eas/node_modules/.bin/eas.cmd build \
  --platform android --profile apk --non-interactive --no-wait
```

- `eas.json` 的 `apk` profile 已配置 `buildType: apk` 与线上 `EXPO_PUBLIC_API_URL`
- 首个构建 ID：`e835f017-8a9b-41ef-9695-5fc62c10ccfb`（约 19 分钟，排队+编译）
- 产物：`deliverables/MoodTrace-v1.0.0.apk`（约 96 MB，全 ABI，EAS 签名）
