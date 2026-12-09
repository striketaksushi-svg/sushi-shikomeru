import { env } from 'cloudflare:workers';
import { drizzle } from 'drizzle-orm/d1';
import * as schema from './schema';

export function getDb() {
  if (!env.DB) throw new Error('D1 binding DB is required. See docs/DEPLOYMENT.md.');
  return drizzle(env.DB, { schema });
}
