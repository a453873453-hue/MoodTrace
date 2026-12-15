// 数据库访问抽象：同一接口两种实现
// - Node 本地/Render：node-postgres 连接池（PG* 分项或 DATABASE_URL）
// - Cloudflare Workers：@neondatabase/serverless（Neon 托管 Postgres，DATABASE_URL）

/** 统一查询接口（对齐 pg 的 query 结果形状，路由层无感切换） */
export interface Db {
  query(text: string, params?: unknown[]): Promise<{ rows: Record<string, unknown>[]; rowCount: number }>;
}
