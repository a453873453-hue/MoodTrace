// 后端配置：均可用环境变量覆盖
// 云端托管（Render/Neon 等）直接给一条 DATABASE_URL 连接串，
// 本地开发继续用 PGHOST/PGPORT/... 分项配置
export const config = {
  port: Number(process.env.PORT ?? 4000),
  databaseUrl: process.env.DATABASE_URL ?? '',
  pg: {
    host: process.env.PGHOST ?? '127.0.0.1',
    port: Number(process.env.PGPORT ?? 5432),
    user: process.env.PGUSER ?? 'postgres',
    password: process.env.PGPASSWORD ?? 'postgres',
    database: process.env.PGDATABASE ?? 'moodtrace',
  },
};
