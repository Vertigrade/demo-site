import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';

/**
 * ORBITAL uses PostgreSQL only for optional cloud saves and the health check.
 * The entire exploration experience runs in the browser, so a missing or
 * unreachable database must never prevent the project from building or running.
 *
 * Resolution order:
 *   1. DATABASE_URL from the environment / .env file.
 *   2. The documented local Docker Compose default (postgres:postgres@127.0.0.1:5432/app_db).
 */
const localDefault = 'postgresql://postgres:postgres@127.0.0.1:5432/app_db';
const databaseUrl = process.env.DATABASE_URL || localDefault;

/** True when DATABASE_URL was supplied explicitly instead of falling back. */
export const usingConfiguredDatabase = Boolean(process.env.DATABASE_URL);

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

export const pool =
  globalForDb.__arenaNextJsPostgresqlPool ??
  new Pool({
    // pg connects lazily: constructing the pool never opens a socket and never throws.
    connectionString: databaseUrl,
    // Keep acquisition bounded so an unreachable database fails fast instead of hanging.
    connectionTimeoutMillis: 8000,
    idleTimeoutMillis: 30000,
    max: 10,
  });

if (process.env.NODE_ENV !== 'production') {
  globalForDb.__arenaNextJsPostgresqlPool = pool;
}

export const db = drizzle(pool);

/** Cheap connectivity probe used by the health endpoint and the setup doctor. */
export async function databaseReachable() {
  try {
    await pool.query('select 1');
    return true;
  } catch {
    return false;
  }
}

export const databaseTarget = databaseUrl.replace(/:\/\/([^:]+):[^@]*@/, '://$1:***@');
