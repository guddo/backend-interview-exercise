# Working in this repo

Conventions for people and coding agents. Read this before you change code.

## Commands

- `npm test` runs the suite against a real Postgres. It needs `docker compose up -d`.
- `npm run typecheck` must pass.
- Run both before you say a change is done.

## Layers

- `routes/` validates input with Fastify JSON schemas and calls a service. No SQL here.
- `services/` holds the business rules. It opens transactions with `withTransaction`.
- `data/` holds the SQL. One module per table. Functions take a `Db` as their first argument so they work inside and outside a transaction.
- Throw `NotFoundError` or `ConflictError` from `lib/errors.ts`. The app maps them to 404 and 409.

## Tenancy

- Every query on tenant data filters on `tenant_id`.
- The tenant comes from the request context (`req.tenantId`) or from a verified signature. Never trust a tenant id from a request body on its own.
- A request for another tenant's item gets 404, not 403.

## Data and migrations

- Add a new file in `migrations/` for every schema change. Never edit a migration that has been applied.
- A migration must be safe to run on a table that already has data.
- Writes that can be retried must be safe to retry.

## Events

- Publish domain events after the transaction commits.
- Event names are `item.<past tense verb>`, for example `item.approved`.

## Tests

- Test through the HTTP layer with `app.inject`, using `useApp()` from `test/helpers.ts`.
- Assert on stored state and published events, not only on the response.
- One behaviour per test. Name the test after the behaviour.

## Style

- TypeScript strict mode. Prefer `const`. No `any`.
- Small functions, plain SQL, no ORM.
