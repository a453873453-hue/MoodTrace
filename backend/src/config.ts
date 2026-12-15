// 后端配置：均可用环境变量覆盖
export const config = {
  port: Number(process.env.PORT ?? 4000),
  pg: {
    host: process.env.PGHOST ?? '127.0.0.1',
    port: Number(process.env.PGPORT ?? 5432),
    user: process.env.PGUSER ?? 'postgres',
    password: process.env.PGPASSWORD ?? 'postgres',
    database: process.env.PGDATABASE ?? 'moodtrace',
  },
};
