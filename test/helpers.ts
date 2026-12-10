import { afterAll, beforeEach } from 'vitest';
import { buildApp } from '../src/app.js';
import { pool } from '../src/data/db.js';
import { EventBus } from '../src/events/bus.js';

export const ACME = { 'x-tenant-id': 'acme', 'x-user-id': 'reviewer@acme.example' };
export const GLOBEX = { 'x-tenant-id': 'globex', 'x-user-id': 'reviewer@globex.example' };

/** A fresh app, event bus and empty database (two tenants, no items) for every test. */
export function useApp() {
  const ctx = {} as { app: ReturnType<typeof buildApp>; bus: EventBus };

  beforeEach(async () => {
    await pool.query(`TRUNCATE tenants, content_items, reviews CASCADE`);
    await pool.query(
      `INSERT INTO tenants (id, name, webhook_secret) VALUES
       ('acme', 'Acme Pharma', 'whsec_acme_test'), ('globex', 'Globex Biologics', 'whsec_globex_test')`,
    );
    ctx.bus = new EventBus();
    ctx.app = buildApp({ bus: ctx.bus });
  });

  afterAll(async () => {
    await pool.end();
  });

  return ctx;
}

export async function createItem(app: ReturnType<typeof buildApp>, headers = ACME, title = 'Item') {
  const res = await app.inject({ method: 'POST', url: '/items', headers, payload: { title, body: 'Body' } });
  return res.json() as { id: string; status: string };
}
