import type { Db } from './db.js';

export type Decision = 'approved' | 'rejected';
export type ReviewSource = 'single' | 'bulk';

export interface NewReview {
  tenantId: string;
  itemId: string;
  reviewer: string;
  decision: Decision;
  comment?: string;
  source: ReviewSource;
}

export async function insertReview(db: Db, review: NewReview): Promise<void> {
  await db.query(
    `INSERT INTO reviews (tenant_id, item_id, reviewer, decision, comment, source) VALUES ($1, $2, $3, $4, $5, $6)`,
    [review.tenantId, review.itemId, review.reviewer, review.decision, review.comment ?? null, review.source],
  );
}

export async function listReviews(db: Db, tenantId: string, itemId: string) {
  const { rows } = await db.query<{ reviewer: string; decision: Decision; comment: string | null; source: ReviewSource; createdAt: Date }>(
    `SELECT reviewer, decision, comment, source, created_at AS "createdAt"
     FROM reviews WHERE tenant_id = $1 AND item_id = $2 ORDER BY created_at`,
    [tenantId, itemId],
  );
  return rows;
}
