import { describe, expect, it } from 'vitest';
import { pool } from '../src/data/db.js';
import { ACME, GLOBEX, createItem, useApp } from './helpers.js';

describe('review', () => {
  const ctx = useApp();

  const review = (id: string, decision: string, headers = ACME) =>
    ctx.app.inject({ method: 'POST', url: `/items/${id}/review`, headers, payload: { decision, comment: 'ok' } });

  it('approves a pending item, records the review and emits an event', async () => {
    const item = await createItem(ctx.app);

    const res = await review(item.id, 'approved');

    expect(res.statusCode).toBe(200);
    const stored = await ctx.app.inject({ method: 'GET', url: `/items/${item.id}`, headers: ACME });
    expect(stored.json()).toMatchObject({
      status: 'approved',
      reviews: [{ reviewer: 'reviewer@acme.example', decision: 'approved', comment: 'ok' }],
    });
    expect(ctx.bus.published).toEqual([
      expect.objectContaining({ type: 'item.approved', tenantId: 'acme', payload: { itemId: item.id, reviewer: 'reviewer@acme.example' } }),
    ]);
  });

  it('rejects a pending item', async () => {
    const item = await createItem(ctx.app);
    const res = await review(item.id, 'rejected');
    expect(res.json().status).toBe('rejected');
    expect(ctx.bus.published.map((e) => e.type)).toEqual(['item.rejected']);
  });

  it('refuses to review an item twice and leaves it unchanged', async () => {
    const item = await createItem(ctx.app);
    await review(item.id, 'approved');

    const res = await review(item.id, 'rejected');

    expect(res.statusCode).toBe(409);
    const { rows } = await pool.query('SELECT count(*)::int AS n FROM reviews WHERE item_id = $1', [item.id]);
    expect(rows[0].n).toBe(1);
    expect(ctx.bus.published).toHaveLength(1);
  });

  it('cannot review another tenant item', async () => {
    const item = await createItem(ctx.app, GLOBEX);
    const res = await review(item.id, 'approved', ACME);
    expect(res.statusCode).toBe(404);
    expect(ctx.bus.published).toHaveLength(0);
  });
});
