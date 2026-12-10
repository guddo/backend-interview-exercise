# Content approval service

A small multi-tenant service. Customers (tenants) submit content items, reviewers approve or reject them, and an external publishing system tells us when an approved item goes live.

It runs locally with no AWS account. Postgres runs in Docker, and an in-process event bus stands in for EventBridge.

## Setup

You work on your own laptop, with the coding agent you normally use. The agent tool is your choice. We look at how you work with it, not at which tool it is.

You need git, Node 22, Docker running and an internet connection. If you use nvm, run `nvm use` in the repo first.

```bash
npm run setup
```

This installs dependencies, starts Postgres on port 5433, runs the migrations, loads seed data and runs the tests. It takes about a minute, or longer the first time Docker downloads the Postgres image.

`AGENTS.md` holds the conventions for this repo. Most coding agents read it. If yours does not, point it there.

Then start the service on port 3000:

```bash
npm run dev
```

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Start the service and restart on change |
| `npm test` | Run the test suite against the `approvals_test` database |
| `npm run typecheck` | Type-check everything |
| `npm run migrate` | Apply new migrations to the local database |
| `npm run seed` | Reset the local database to the seed data |
| `npm run send-webhook -- <file>` | Send a signed webhook fixture to the running service |

## Layout

```
src/
  app.ts                 Fastify app: body parsing, error handling, routes
  routes/                HTTP layer: validation and mapping to services
  services/              Business rules and transactions
  data/                  SQL, one module per table, and the migration runner
  events/bus.ts          In-process event bus (EventBridge stand-in)
  lib/                   Small shared helpers
migrations/              Plain SQL, applied in name order
scripts/                 Seed data and the webhook sender
fixtures/webhooks/       Sample deliveries from the publishing system
test/                    Tests, run against a real Postgres
tasks/                   Interview tasks
```

## API

Every `/items` request needs `x-tenant-id` and `x-user-id` headers. In production the API Gateway authoriser sets them from the caller's token.

| Method and path | Purpose |
|---|---|
| `POST /items` | Submit an item. It starts as `pending`. |
| `GET /items?status=` | List the tenant's items |
| `GET /items/:id` | One item with its reviews |
| `POST /items/:id/review` | Approve or reject a pending item. Emits `item.approved` or `item.rejected`. |

Item status moves `pending` to `approved` or `rejected`. An approved item becomes `live` when the publishing system publishes it.

```bash
curl -s localhost:3000/items -H 'x-tenant-id: acme' -H 'x-user-id: me@acme.example'
```
