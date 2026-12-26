import { sql } from 'drizzle-orm';
import { db, databaseReachable, usingConfiguredDatabase } from '@/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await db.execute(sql`select 1`);
    return Response.json({ ok: true, database: 'connected' });
  } catch {
    // Exploration and local saves are browser-side, so an unavailable database
    // is a degraded optional service, not a broken application.
    return Response.json(
      {
        ok: false,
        database: 'unavailable',
        configured: usingConfiguredDatabase,
        hint: 'Start PostgreSQL (docker compose up -d) or set DATABASE_URL. Exploration, scanning, journal and local saves still work without it; only cloud synchronization and this health check are affected.',
      },
      { status: 503 },
    );
  }
}

export async function HEAD() {
  return (await databaseReachable()) ? new Response(null, { status: 200 }) : new Response(null, { status: 503 });
}
