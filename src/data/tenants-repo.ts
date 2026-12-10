import type { Db } from './db.js';

export interface Tenant {
  id: string;
  name: string;
  webhookSecret: string;
}

export async function findTenant(db: Db, id: string): Promise<Tenant | undefined> {
  const { rows } = await db.query<Tenant>(
    `SELECT id, name, webhook_secret AS "webhookSecret" FROM tenants WHERE id = $1`,
    [id],
  );
  return rows[0];
}
