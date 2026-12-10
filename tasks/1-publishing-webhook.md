# Task 1: publishing webhook consumer

20 minutes. Use your coding agent.

## Context

When an approved item goes live on a customer's portal, the external publishing system calls us. It also calls us when it takes an item down. Today nothing receives these calls.

## The contract

`POST /webhooks/publishing`

Headers:

- `x-publisher-tenant`: the tenant id.
- `x-publisher-signature`: `t=<unix seconds>,v1=<hex>`, an HMAC-SHA256 of `<t>.<raw body>` keyed with the tenant's `webhook_secret`. `src/lib/signature.ts` already verifies this, and `req.rawBody` holds the raw body.

Body:

```json
{
  "deliveryId": "dlv_7f3a01",
  "type": "item.published",
  "tenantId": "acme",
  "itemId": "00000000-0000-4000-8000-000000000001",
  "sequence": 1,
  "publishedUrl": "https://portal.acme.example/content/dosing-guide-q1",
  "occurredAt": "2026-12-01T09:00:00Z"
}
```

- `type` is `item.published` or `item.unpublished`. `publishedUrl` is only on `item.published`.
- `sequence` goes up for each event about the same item.
- Delivery is at least once. The publisher retries until it gets a 2xx, with the same `deliveryId`.
- Deliveries can arrive out of order.

## What it must do

- `item.published` makes an approved item `live` and stores its URL and the time it went live.
- `item.unpublished` makes a live item `approved` again.
- Processing the same delivery twice has the same effect as processing it once.
- An older event never overwrites a newer one.
- A delivery can only change an item of the tenant that signed it.

The response codes for a duplicate, a stale event or an unknown item are your choice. Be ready to say why.

## How to work

1. Before you build, tell us in a minute or two what you would spike or check first, and why.
2. Then drive your coding agent to build it. Talk us through what you ask it and what you check.
3. `fixtures/webhooks/` has sample deliveries for the seeded data. With the service running, send them with:

   ```bash
   npm run seed
   npm run send-webhook -- fixtures/webhooks/*.json
   ```

You will probably not finish. When time is up, tell us what is left and what you would check before merging.
