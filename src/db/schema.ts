import { pgTable, uuid, text, jsonb, timestamp } from 'drizzle-orm/pg-core';
import type { Profile } from '@/lib/profile';
export const expeditionProfiles = pgTable('orbital_expeditions', {
  id: uuid('id').defaultRandom().primaryKey(),
  accessHash: text('access_hash').notNull(),
  profile: jsonb('profile').$type<Profile>().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});
