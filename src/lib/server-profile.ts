import { createHash, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import { profileSchema } from './profile';
export const expeditionId = z.string().uuid();
export const cloudBody = z.object({ profile: profileSchema });
export const hashKey = (key: string) => createHash('sha256').update(key).digest('hex');
export function authorized(request: Request, accessHash: string) { const key = request.headers.get('authorization')?.replace(/^Bearer /, '') || ''; if (!z.string().uuid().safeParse(key).success) return false; const a = Buffer.from(hashKey(key)); const b = Buffer.from(accessHash); return a.length === b.length && timingSafeEqual(a, b); }
const buckets = new Map<string, { count: number; until: number }>();
export function rateLimited(request: Request, limit = 40) { const key = request.headers.get('x-forwarded-for')?.split(',')[0] || 'local'; const now = Date.now(); if (buckets.size > 2000) for (const [k, v] of buckets) if (v.until < now) buckets.delete(k); let b = buckets.get(key); if (!b || b.until < now) { b = { count: 0, until: now + 60000 }; buckets.set(key, b); } return ++b.count > limit; }
export async function readCloudBody(request: Request) { const text = await request.text(); if (text.length > 600000) return null; try { const r = cloudBody.safeParse(JSON.parse(text)); return r.success ? r.data : null; } catch { return null; } }
export const privateHeaders = { 'Cache-Control': 'no-store' };
