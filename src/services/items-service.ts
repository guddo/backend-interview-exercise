import { pool } from '../data/db.js';
import { findItem, insertItem, listItems, type ContentItem, type ItemStatus } from '../data/items-repo.js';
import { listReviews } from '../data/reviews-repo.js';
import { NotFoundError } from '../lib/errors.js';

export async function createItem(tenantId: string, input: { title: string; body: string }): Promise<ContentItem> {
  return insertItem(pool, tenantId, input);
}

export async function getItems(tenantId: string, status?: ItemStatus): Promise<ContentItem[]> {
  return listItems(pool, tenantId, status);
}

export async function getItem(tenantId: string, id: string) {
  const item = await findItem(pool, tenantId, id);
  if (!item) throw new NotFoundError('content item', id);
  return { ...item, reviews: await listReviews(pool, tenantId, id) };
}
