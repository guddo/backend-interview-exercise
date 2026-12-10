import pg from 'pg';
import { migrate } from '../src/data/migrate.js';

/** Rebuilds the test database from the migrations before each run. */
export default async function setup(): Promise<void> {
  const url = process.env.TEST_DATABASE_URL ?? 'postgres://app:app@localhost:5433/approvals_test';
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  await client.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public');
  await client.end();
  await migrate(url);
}
