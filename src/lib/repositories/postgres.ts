import { Pool } from "pg";

const globalPool = globalThis as typeof globalThis & { skilloraDatabasePool?: Pool };

export function getDatabasePool(): Pool | null {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return null;
  if (!globalPool.skilloraDatabasePool) {
    globalPool.skilloraDatabasePool = new Pool({ connectionString, max: 3, idleTimeoutMillis: 10000 });
  }
  return globalPool.skilloraDatabasePool;
}
