import type { Db } from './db.js';

export type ItemStatus = 'pending' | 'approved' | 'rejected' | 'live';

export interface ContentItem {
  id: string;
  tenantId: string;
  title: string;
  body: string;
  status: ItemStatus;
  createdAt: Date;
  updatedAt: Date;
}

const COLUMNS = `id, tenant_id AS "tenantId", title, body, status,
  created_at AS "createdAt", updated_at AS "updatedAt"`;

export async function insertItem(
  db: Db,
  tenantId: string,
  input: { title: string; body: string },
): Promise<ContentItem> {
  const { rows } = await db.query<ContentItem>(
    `INSERT INTO content_items (tenant_id, title, body) VALUES ($1, $2, $3) RETURNING ${COLUMNS}`,
    [tenantId, input.title, input.body],
  );
  return rows[0]!;
}

export async function listItems(db: Db, tenantId: string, status?: ItemStatus): Promise<ContentItem[]> {
  const { rows } = await db.query<ContentItem>(
    `SELECT ${COLUMNS} FROM content_items
     WHERE tenant_id = $1 AND ($2::text IS NULL OR status = $2)
     ORDER BY created_at, id`,
    [tenantId, status ?? null],
  );
  return rows;
}

export async function findItem(
  db: Db,
  tenantId: string,
  id: string,
  opts: { forUpdate?: boolean } = {},
): Promise<ContentItem | undefined> {
  const { rows } = await db.query<ContentItem>(
    `SELECT ${COLUMNS} FROM content_items WHERE tenant_id = $1 AND id = $2${opts.forUpdate ? ' FOR UPDATE' : ''}`,
    [tenantId, id],
  );
  return rows[0];
}

export async function setStatus(db: Db, tenantId: string, id: string, status: ItemStatus): Promise<ContentItem> {
  const { rows } = await db.query<ContentItem>(
    `UPDATE content_items SET status = $3, updated_at = now()
     WHERE tenant_id = $1 AND id = $2 RETURNING ${COLUMNS}`,
    [tenantId, id, status],
  );
  return rows[0]!;
}

export async function findForApproval(db: Db, tenantId: string, ids: string[]): Promise<ContentItem[]> {
  const { rows } = await db.query<ContentItem>(
    `SELECT ${COLUMNS} FROM content_items
     WHERE tenant_id = $1 AND id = ANY($2::uuid[])
     ORDER BY created_at, id`,
    [tenantId, ids],
  );
  return rows;
}

export async function findAllPending(db: Db): Promise<ContentItem[]> {
  const { rows } = await db.query<ContentItem>(
    `SELECT ${COLUMNS} FROM content_items WHERE status = 'pending' ORDER BY created_at, id`,
  );
  return rows;
}
