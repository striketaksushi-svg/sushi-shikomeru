import { env } from 'cloudflare:workers';
import { eq, and, sql } from 'drizzle-orm';
import { getDb } from '../../../db';
import { kitchenState } from '../../../db/schema';
import { makeSeed, stateSchema } from '../../../lib/kitchen';
import { authorize, accessMode, sameOriginMutation } from '../../../lib/access';

export const dynamic = 'force-dynamic';
const limit = 2_000_000;
const json = (body: unknown, status = 200) => Response.json(body, {
  status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
});
export async function GET(request: Request) {
  if (!await authorize(request, env)) return json({ error: 'アクセス権を確認してください' }, 401);
  try {
    const db = getDb();
    let [row] = await db.select().from(kitchenState).where(eq(kitchenState.id, 'kitchen'));
    if (!row) {
      await db.insert(kitchenState).values({ id: 'kitchen', data: JSON.stringify(makeSeed()), version: 1, updatedAt: new Date().toISOString() }).onConflictDoNothing();
      [row] = await db.select().from(kitchenState).where(eq(kitchenState.id, 'kitchen'));
    }
    return json({ data: stateSchema.parse(JSON.parse(row.data)), version: row.version, updatedAt: row.updatedAt, accessMode: accessMode(env) });
  } catch { return json({ error: 'データを読み込めません。時間をおいて再試行してください。' }, 500); }
}
export async function PUT(request: Request) {
  if (!await authorize(request, env)) return json({ error: 'アクセス権を確認してください' }, 401);
  if (!sameOriginMutation(request)) return json({ error: '送信元を確認できません' }, 403);
  if (Number(request.headers.get('content-length')) > limit) return json({ error: 'データ量の上限を超えています' }, 413);
  let payload: { data?: unknown; version?: number };
  try {
    const reader = request.body?.getReader();
    if (!reader) return json({ error: '入力内容を確認してください' }, 400);
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > limit) { await reader.cancel(); return json({ error: 'データ量の上限を超えています' }, 413); }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
    payload = JSON.parse(new TextDecoder().decode(bytes));
  } catch { return json({ error: '入力内容を確認してください' }, 400); }
  if (!payload || typeof payload !== 'object') return json({ error: '入力内容を確認してください' }, 400);
  const parsed = stateSchema.safeParse(payload.data);
  if (!parsed.success || !Number.isSafeInteger(payload.version) || payload.version! < 1) return json({ error: '入力内容を確認してください' }, 400);
  try {
    const updatedAt = new Date().toISOString();
    const result = await getDb().update(kitchenState).set({ data: JSON.stringify(parsed.data), version: sql`${kitchenState.version}+1`, updatedAt })
      .where(and(eq(kitchenState.id, 'kitchen'), eq(kitchenState.version, payload.version!))).returning({ version: kitchenState.version });
    if (!result.length) return json({ error: '別の端末で更新されました。最新データを読み込み、もう一度操作してください。' }, 409);
    return json({ version: result[0].version, updatedAt });
  } catch { return json({ error: '保存できませんでした。接続を確認して再試行してください。' }, 500); }
}
