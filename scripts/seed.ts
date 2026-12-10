import { pathToFileURL } from 'node:url';
import { pool } from '../src/data/db.js';

/** Fixed ids so the webhook fixtures can refer to them. */
export const TENANTS = {
  acme: { id: 'acme', name: 'Acme Pharma', webhookSecret: 'whsec_acme_local' },
  globex: { id: 'globex', name: 'Globex Biologics', webhookSecret: 'whsec_globex_local' },
} as const;

export const ITEMS = [
  { id: '00000000-0000-4000-8000-000000000001', tenantId: 'acme', title: 'Dosing guide, Q1 update', status: 'approved' },
  { id: '00000000-0000-4000-8000-000000000002', tenantId: 'acme', title: 'HCP newsletter, December', status: 'approved' },
  { id: '00000000-0000-4000-8000-000000000003', tenantId: 'acme', title: 'Patient leaflet, draft 2', status: 'pending' },
  { id: '00000000-0000-4000-8000-000000000004', tenantId: 'acme', title: 'Congress poster abstract', status: 'rejected' },
  { id: '00000000-0000-4000-8000-000000000005', tenantId: 'globex', title: 'Field force briefing', status: 'approved' },
] as const;

export async function seed(): Promise<void> {
  await pool.query('TRUNCATE tenants, content_items, reviews CASCADE');
  for (const t of Object.values(TENANTS)) {
    await pool.query('INSERT INTO tenants (id, name, webhook_secret) VALUES ($1, $2, $3)', [t.id, t.name, t.webhookSecret]);
  }
  for (const item of ITEMS) {
    await pool.query(
      `INSERT INTO content_items (id, tenant_id, title, body, status) VALUES ($1, $2, $3, $4, $5)`,
      [item.id, item.tenantId, item.title, `Body of "${item.title}".`, item.status],
    );
    if (item.status === 'approved' || item.status === 'rejected') {
      await pool.query(
        `INSERT INTO reviews (tenant_id, item_id, reviewer, decision, source)
         VALUES ($1, $2, 'reviewer@example.com', $3, 'single')`,
        [item.tenantId, item.id, item.status],
      );
    }
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  await seed();
  await pool.end();
  console.log(`Seeded ${Object.keys(TENANTS).length} tenants and ${ITEMS.length} items`);
}
