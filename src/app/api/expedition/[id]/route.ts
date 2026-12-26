import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { expeditionProfiles } from '@/db/schema';
import { authorized, expeditionId, privateHeaders, rateLimited, readCloudBody } from '@/lib/server-profile';
export const runtime = 'nodejs';
type Context = { params: Promise<{ id: string }> };
async function getSave(request: Request, ctx: Context) { const { id } = await ctx.params; if (!expeditionId.safeParse(id).success) return null; const [save] = await db.select().from(expeditionProfiles).where(eq(expeditionProfiles.id, id)).limit(1); return save && authorized(request, save.accessHash) ? save : null; }
export async function GET(request: Request, ctx: Context) {
  if (rateLimited(request)) return Response.json({ error: 'Too many requests.' }, { status: 429 });
  try { const save = await getSave(request, ctx); if (!save) return Response.json({ error: 'Save not found or recovery key incorrect.' }, { status: 404 }); return Response.json({ profile: save.profile, updatedAt: save.updatedAt }, { headers: privateHeaders }); } catch { return Response.json({ error: 'Cloud storage temporarily unavailable.' }, { status: 503 }); }
}
export async function PUT(request: Request, ctx: Context) {
  if (rateLimited(request)) return Response.json({ error: 'Too many requests.' }, { status: 429 });
  const body = await readCloudBody(request); if (!body) return Response.json({ error: 'Invalid expedition data.' }, { status: 400 });
  try { const save = await getSave(request, ctx); if (!save) return Response.json({ error: 'Save not found or recovery key incorrect.' }, { status: 404 }); const updatedAt = new Date(); await db.update(expeditionProfiles).set({ profile: body.profile, updatedAt }).where(eq(expeditionProfiles.id, save.id)); return Response.json({ saved: true, updatedAt }, { headers: privateHeaders }); } catch { return Response.json({ error: 'Cloud storage temporarily unavailable. Your local save is safe.' }, { status: 503 }); }
}
