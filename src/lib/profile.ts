import { z } from 'zod';
import { ACHIEVEMENTS, SPECIMENS } from './orbital-data';
export const settingsSchema = z.object({
  sensitivity: z.number().min(.2).max(2), master: z.number().min(0).max(1), music: z.number().min(0).max(1), sfx: z.number().min(0).max(1),
  subtitles: z.boolean(), reducedMotion: z.boolean(), invertY: z.boolean(), readable: z.boolean(), quality: z.enum(['auto', 'low', 'high']),
});
export const profileSchema = z.object({
  version: z.literal(1), callsign: z.string().trim().min(1).max(24), discoveries: z.array(z.string()).max(30).transform(a => [...new Set(a.filter(id => SPECIMENS.some(s => s.id === id)))]),
  visited: z.array(z.enum(['landing', 'forest', 'caves', 'ocean', 'ruins'])).max(10).transform(a => [...new Set(a)]),
  notes: z.array(z.object({ id: z.string().max(80), text: z.string().max(4000), date: z.string().max(40) })).max(100),
  upgrades: z.array(z.enum(['scanner', 'boots', 'engine'])).max(3).transform(a => [...new Set(a)]), achievements: z.array(z.string().max(40)).max(30).transform(a => [...new Set(a.filter(id => ACHIEVEMENTS.some(x => x.id === id)))]),
  awakened: z.boolean(), tutorialDone: z.boolean(), signalFound: z.boolean(), playSeconds: z.number().min(0).max(1e9),
  settings: settingsSchema,
});
export type Profile = z.infer<typeof profileSchema>;
export type Settings = z.infer<typeof settingsSchema>;
export const defaultSettings: Settings = { sensitivity: 1, master: .6, music: .35, sfx: .65, subtitles: true, reducedMotion: false, invertY: false, readable: false, quality: 'auto' };
export const newProfile = (): Profile => ({ version: 1, callsign: 'EXPLORER 01', discoveries: [], visited: ['landing'], notes: [], upgrades: [], achievements: [], awakened: false, tutorialDone: false, signalFound: false, playSeconds: 0, settings: { ...defaultSettings } });
export function validateProfile(input: unknown): Profile | null { const result = profileSchema.safeParse(input); return result.success ? result.data : null; }
