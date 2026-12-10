export interface Versioned {
  id: string;
  /** ISO 8601 timestamp. May carry any UTC offset. */
  updatedAt: string;
}

/**
 * Merges pages fetched one after another from a cursor-paginated API into one list.
 *
 * The source can change between page requests, so the same record can appear on more
 * than one page, with different versions.
 *
 * - Keep one copy of each record: the version with the latest updatedAt.
 *   If two copies have the same updatedAt, keep the one seen first.
 * - Order the result by updatedAt, newest first, then by id ascending.
 * - Do not change the input.
 */
export function mergePages<T extends Versioned>(pages: T[][]): T[] {
  throw new Error('Not implemented');
}
