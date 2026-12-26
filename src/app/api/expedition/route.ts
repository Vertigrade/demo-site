import { randomUUID } from 'node:crypto';
import { db } from '@/db';
import { expeditionProfiles } from '@/db/schema';
import { hashKey, privateHeaders, rateLimited, readCloudBody } from '@/lib/server-profile';
export const runtime = 'nodejs';
export async function POST(request: Request) {
  if (rateLimited(request, 12)) return Response.json({ error: 'Please wait a minute before creating another save.' }, { status: 429 });
  const body = await readCloudBody(request); if (!body) return Response.json({ error: 'Invalid expedition data.' }, { status: 400 });
  try { const key = randomUUID(); const [save] = await db.insert(expeditionProfiles).values({ accessHash: hashKey(key), profile: body.profile }).returning({ id: expeditionProfiles.id }); return Response.json({ id: save.id, key }, { status: 201, headers: privateHeaders }); }
  catch { return Response.json({ error: 'Cloud storage unavailable. Your local save is safe.' }, { status: 503 }); }
}
