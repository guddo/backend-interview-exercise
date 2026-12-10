import { describe, expect, it } from 'vitest';
import { ACME, createItem, useApp } from './helpers.js';

describe('bulk approve', () => {
  const ctx = useApp();

  const bulkApprove = (payload: object) =>
    ctx.app.inject({ method: 'POST', url: '/items/bulk-approve', headers: ACME, payload });

  it('approves the selected items', async () => {
    const first = await createItem(ctx.app);
    const second = await createItem(ctx.app);
    await createItem(ctx.app);

    const res = await bulkApprove({ itemIds: [first.id, second.id], comment: 'Batch sign-off' });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ approved: 2, itemIds: [first.id, second.id] });
  });

  it('approves all pending items', async () => {
    await createItem(ctx.app);
    await createItem(ctx.app);

    const res = await bulkApprove({ all: true });

    expect(res.statusCode).toBe(200);
    expect(res.json().approved).toBe(2);
  });

  it('emits item.approved for each item', async () => {
    const first = await createItem(ctx.app);
    const second = await createItem(ctx.app);

    await bulkApprove({ itemIds: [first.id, second.id] });

    expect(ctx.bus.published.map((e) => e.payload.itemId)).toEqual([first.id, second.id]);
  });

  it('records the review as a bulk action', async () => {
    const item = await createItem(ctx.app);

    await bulkApprove({ itemIds: [item.id] });

    const res = await ctx.app.inject({ method: 'GET', url: `/items/${item.id}`, headers: ACME });
    expect(res.json().reviews).toEqual([expect.objectContaining({ decision: 'approved', source: 'bulk' })]);
  });

  it('requires itemIds or all', async () => {
    const res = await bulkApprove({});
    expect(res.statusCode).toBe(400);
  });
});
