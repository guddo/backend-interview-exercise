/**
 * Sends a webhook fixture to the running service, signed the way the publishing system signs it.
 *
 *   npm run send-webhook -- fixtures/webhooks/01-published.json
 *   npm run send-webhook -- fixtures/webhooks/*.json      (sends them in name order)
 */
import { readFile } from 'node:fs/promises';
import { sign } from '../src/lib/signature.js';
import { TENANTS } from './seed.js';

const base = process.env.BASE_URL ?? 'http://localhost:3000';
const files = process.argv.slice(2).sort();
if (files.length === 0) {
  console.error('Usage: npm run send-webhook -- <fixture.json> [...]');
  process.exit(1);
}

for (const file of files) {
  const fixture = JSON.parse(await readFile(file, 'utf8')) as { tenant: keyof typeof TENANTS; body: unknown };
  const raw = JSON.stringify(fixture.body);
  const res = await fetch(`${base}/webhooks/publishing`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-publisher-tenant': fixture.tenant,
      'x-publisher-signature': sign(raw, TENANTS[fixture.tenant].webhookSecret),
    },
    body: raw,
  });
  console.log(`${file}: ${res.status} ${await res.text()}`);
}
