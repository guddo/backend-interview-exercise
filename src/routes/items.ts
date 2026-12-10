import type { FastifyInstance } from 'fastify';
import type { ItemStatus } from '../data/items-repo.js';
import type { ApprovalService } from '../services/approval-service.js';
import { createItem, getItem, getItems } from '../services/items-service.js';

const idParams = {
  type: 'object',
  required: ['id'],
  properties: { id: { type: 'string', format: 'uuid' } },
} as const;

export async function itemRoutes(app: FastifyInstance, opts: { approvals: ApprovalService }) {
  // Stand-in for the API Gateway authoriser: it would set these from the caller's token.
  app.addHook('preHandler', async (req, reply) => {
    const tenantId = req.headers['x-tenant-id'];
    const userId = req.headers['x-user-id'];
    if (typeof tenantId !== 'string' || typeof userId !== 'string') {
      return reply.code(401).send({ error: 'x-tenant-id and x-user-id headers are required' });
    }
    req.tenantId = tenantId;
    req.userId = userId;
  });

  app.post<{ Body: { title: string; body: string } }>(
    '/items',
    {
      schema: {
        body: {
          type: 'object',
          required: ['title', 'body'],
          additionalProperties: false,
          properties: {
            title: { type: 'string', minLength: 1, maxLength: 200 },
            body: { type: 'string', minLength: 1 },
          },
        },
      },
    },
    async (req, reply) => reply.code(201).send(await createItem(req.tenantId, req.body)),
  );

  app.get<{ Querystring: { status?: ItemStatus } }>(
    '/items',
    {
      schema: {
        querystring: {
          type: 'object',
          properties: { status: { type: 'string', enum: ['pending', 'approved', 'rejected', 'live'] } },
        },
      },
    },
    async (req) => ({ items: await getItems(req.tenantId, req.query.status) }),
  );

  app.get<{ Params: { id: string } }>('/items/:id', { schema: { params: idParams } }, async (req) =>
    getItem(req.tenantId, req.params.id),
  );

  app.post<{ Params: { id: string }; Body: { decision: 'approved' | 'rejected'; comment?: string } }>(
    '/items/:id/review',
    {
      schema: {
        params: idParams,
        body: {
          type: 'object',
          required: ['decision'],
          additionalProperties: false,
          properties: {
            decision: { type: 'string', enum: ['approved', 'rejected'] },
            comment: { type: 'string', maxLength: 2000 },
          },
        },
      },
    },
    async (req) =>
      opts.approvals.review({
        tenantId: req.tenantId,
        itemId: req.params.id,
        reviewer: req.userId,
        decision: req.body.decision,
        comment: req.body.comment,
      }),
  );
}
