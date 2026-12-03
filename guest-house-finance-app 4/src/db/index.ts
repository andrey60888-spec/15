import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

export function getPool(): Pool | null {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    return null;
  }

  if (!globalForDb.__arenaNextJsPostgresqlPool) {
    globalForDb.__arenaNextJsPostgresqlPool = new Pool({
      connectionString: databaseUrl,
      ssl: databaseUrl.includes("sslmode=require") ? { rejectUnauthorized: false } : undefined,
    });
  }

  return globalForDb.__arenaNextJsPostgresqlPool;
}

// Proxy database accessor that gracefully handles missing DATABASE_URL during static builds
export const db = new Proxy({} as ReturnType<typeof drizzle>, {
  get(_target, prop) {
    const pool = getPool();
    if (!pool) {
      // Return a safe dummy or mock if DB is not configured (e.g., during Cloudflare build phase)
      if (prop === "execute") {
        return async () => ({ rows: [] });
      }
      if (prop === "select") {
        return () => ({
          from: () => ({
            orderBy: async () => [],
            where: async () => [],
          }),
        });
      }
      return () => {
        throw new Error(
          "DATABASE_URL не настроен. Укажите переменную окружения DATABASE_URL в настройках хостинга."
        );
      };
    }
    const realDb = drizzle(pool);
    return (realDb as any)[prop];
  },
});
