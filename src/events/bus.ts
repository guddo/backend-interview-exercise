/**
 * In-process stand-in for EventBridge. Handlers run in the publisher's process,
 * and every published event is kept in `published` so tests can assert on it.
 */
export interface DomainEvent {
  type: string;
  tenantId: string;
  payload: Record<string, unknown>;
  occurredAt: string;
}

type Handler = (event: DomainEvent) => Promise<void> | void;

export class EventBus {
  readonly published: DomainEvent[] = [];
  private readonly handlers = new Map<string, Handler[]>();

  subscribe(type: string, handler: Handler): void {
    this.handlers.set(type, [...(this.handlers.get(type) ?? []), handler]);
  }

  async publish(event: DomainEvent): Promise<void> {
    this.published.push(event);
    for (const handler of this.handlers.get(event.type) ?? []) {
      await handler(event);
    }
  }
}
