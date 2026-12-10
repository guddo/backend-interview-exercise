import { describe, expect, it } from 'vitest';
import { ACME, GLOBEX, createItem, useApp } from './helpers.js';

describe('items', () => {
  const ctx = useApp();

  it('creates an item as pending', async () => {
    const res = await ctx.app.inject({
      method: 'POST',
      url: '/items',
      headers: ACME,
      payload: { title: 'Leaflet', body: 'Text' },
    });
    expect(res.statusCode).toBe(201);
    expect(res.json()).toMatchObject({ tenantId: 'acme', title: 'Leaflet', status: 'pending' });
  });

  it('rejects a request with no tenant', async () => {
    const res = await ctx.app.inject({ method: 'GET', url: '/items' });
    expect(res.statusCode).toBe(401);
  });

  it('rejects an invalid body', async () => {
    const res = await ctx.app.inject({ method: 'POST', url: '/items', headers: ACME, payload: { title: '' } });
    expect(res.statusCode).toBe(400);
  });

  it('lists only the caller tenant items', async () => {
    await createItem(ctx.app, ACME, 'Acme one');
    await createItem(ctx.app, GLOBEX, 'Globex one');

    const res = await ctx.app.inject({ method: 'GET', url: '/items', headers: ACME });
    expect(res.json().items.map((i: { title: string }) => i.title)).toEqual(['Acme one']);
  });

  it('filters by status', async () => {
    const item = await createItem(ctx.app);
    await createItem(ctx.app);
    await ctx.app.inject({ method: 'POST', url: `/items/${item.id}/review`, headers: ACME, payload: { decision: 'approved' } });

    const res = await ctx.app.inject({ method: 'GET', url: '/items?status=approved', headers: ACME });
    expect(res.json().items.map((i: { id: string }) => i.id)).toEqual([item.id]);
  });

  it('does not return another tenant item', async () => {
    const item = await createItem(ctx.app, GLOBEX);
    const res = await ctx.app.inject({ method: 'GET', url: `/items/${item.id}`, headers: ACME });
    expect(res.statusCode).toBe(404);
  });
});
