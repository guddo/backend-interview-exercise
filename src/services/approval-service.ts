import { withTransaction } from '../data/db.js';
import { findItem, setStatus, type ContentItem } from '../data/items-repo.js';
import { insertReview, type Decision } from '../data/reviews-repo.js';
import type { EventBus } from '../events/bus.js';
import { ConflictError, NotFoundError } from '../lib/errors.js';

export interface ReviewInput {
  tenantId: string;
  itemId: string;
  reviewer: string;
  decision: Decision;
  comment?: string;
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
        await insertReview(tx, input);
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
  };
}

export type ApprovalService = ReturnType<typeof createApprovalService>;
