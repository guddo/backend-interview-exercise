import Fastify, { type FastifyError, type FastifyInstance } from 'fastify';
import { EventBus } from './events/bus.js';
import { AppError } from './lib/errors.js';
import { itemRoutes } from './routes/items.js';
import { createApprovalService } from './services/approval-service.js';

declare module 'fastify' {
  interface FastifyRequest {
    tenantId: string;
    userId: string;
    /** The unparsed JSON body, kept for signature checks. */
    rawBody?: string;
  }
}

export function buildApp(deps: { bus?: EventBus } = {}): FastifyInstance {
  const bus = deps.bus ?? new EventBus();
  const app = Fastify({ logger: process.env.NODE_ENV !== 'test' });

  app.decorateRequest('tenantId', '');
  app.decorateRequest('userId', '');

  app.addContentTypeParser('application/json', { parseAs: 'string' }, (req, body, done) => {
    req.rawBody = body as string;
    try {
      done(null, body === '' ? undefined : JSON.parse(body as string));
    } catch (err) {
      (err as AppError & { statusCode: number }).statusCode = 400;
      done(err as Error, undefined);
    }
  });

  app.setErrorHandler((err: FastifyError, req, reply) => {
    if (err instanceof AppError) return reply.code(err.statusCode).send({ error: err.message });
    if (err.validation || (err.statusCode && err.statusCode < 500)) {
      return reply.code(err.statusCode ?? 400).send({ error: err.message });
    }
    req.log.error(err);
    return reply.code(500).send({ error: 'Internal server error' });
  });

  app.get('/health', async () => ({ ok: true }));
  app.register(itemRoutes, { approvals: createApprovalService(bus) });

  return app;
}
