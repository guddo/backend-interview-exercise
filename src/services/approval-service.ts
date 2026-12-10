import { pool, withTransaction } from '../data/db.js';
import { findAllPending, findForApproval, findItem, setStatus, type ContentItem } from '../data/items-repo.js';
import { insertReview, type Decision } from '../data/reviews-repo.js';
import type { EventBus } from '../events/bus.js';
import { AppError, ConflictError, NotFoundError } from '../lib/errors.js';

export interface ReviewInput {
  tenantId: string;
  itemId: string;
  reviewer: string;
  decision: Decision;
  comment?: string;
}

export interface BulkApproveInput {
  tenantId: string;
  reviewer: string;
  itemIds?: string[];
  all?: boolean;
  comment?: string;
}

export interface BulkApproveResult {
  approved: number;
  itemIds: string[];
}

export function createApprovalService(bus: EventBus) {
  return {
    async review(input: ReviewInput): Promise<ContentItem> {
      const item = await withTransaction(async (tx) => {
        const current = await findItem(tx, input.tenantId, input.itemId, { forUpdate: true });
        if (!current) throw new NotFoundError('content item', input.itemId);
        if (current.status !== 'pending') {
          throw new ConflictError(`content item ${input.itemId} is ${current.status}, not pending`);
        }
        await insertReview(tx, { ...input, source: 'single' });
        return setStatus(tx, input.tenantId, input.itemId, input.decision);
      });

      // Published after commit, so consumers never see an event for a rolled-back change.
      await bus.publish({
        type: `item.${input.decision}`,
        tenantId: input.tenantId,
        payload: { itemId: item.id, reviewer: input.reviewer },
        occurredAt: new Date().toISOString(),
      });
      return item;
    },

    async bulkApprove(input: BulkApproveInput): Promise<BulkApproveResult> {
      if (!input.all && !input.itemIds?.length) {
        throw new AppError(400, 'Provide itemIds or set all to true');
      }

      let items = input.all ? await findAllPending(pool) : await findForApproval(pool, input.tenantId, input.itemIds ?? []);

      for (const item of items) {
        await withTransaction(async (tx) => {
          await insertReview(tx, {
            tenantId: item.tenantId,
            itemId: item.id,
            reviewer: input.reviewer,
            decision: 'approved',
            comment: input.comment,
            source: 'bulk',
          });
          await setStatus(tx, item.tenantId, item.id, 'approved');
        });

        try {
          await bus.publish({
            type: 'item.approved',
            tenantId: item.tenantId,
            payload: { itemId: item.id, reviewer: input.reviewer },
            occurredAt: new Date().toISOString(),
          });
        } catch {
          // continue with the remaining items
        }
      }

      return { approved: items.length, itemIds: items.map((item) => item.id) };
    },
  };
}

export type ApprovalService = ReturnType<typeof createApprovalService>;
