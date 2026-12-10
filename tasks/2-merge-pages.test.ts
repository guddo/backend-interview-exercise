import { describe, expect, it } from 'vitest';
import { mergePages } from '../src/lib/merge-pages.js';

const r = (id: string, updatedAt: string, note = '') => ({ id, updatedAt, note });

describe('mergePages', () => {
  it('returns an empty list for no pages and for empty pages', () => {
    expect(mergePages([])).toEqual([]);
    expect(mergePages([[], []])).toEqual([]);
  });

  it('orders one page newest first', () => {
    const page = [r('a', '2026-12-01T08:00:00Z'), r('b', '2026-12-01T10:00:00Z'), r('c', '2026-12-01T09:00:00Z')];
    expect(mergePages([page]).map((x) => x.id)).toEqual(['b', 'c', 'a']);
  });

  it('keeps the latest version of a record that appears on two pages', () => {
    const pages = [
      [r('a', '2026-12-01T10:00:00Z', 'old'), r('b', '2026-12-01T09:00:00Z')],
      [r('a', '2026-12-01T11:00:00Z', 'new')],
    ];
    expect(mergePages(pages)).toEqual([r('a', '2026-12-01T11:00:00Z', 'new'), r('b', '2026-12-01T09:00:00Z')]);
  });

  it('keeps the latest version even when it is on the earlier page', () => {
    const pages = [[r('a', '2026-12-01T11:00:00Z', 'new')], [r('a', '2026-12-01T10:00:00Z', 'old')]];
    expect(mergePages(pages)).toEqual([r('a', '2026-12-01T11:00:00Z', 'new')]);
  });

  it('breaks ties on updatedAt by id', () => {
    const pages = [[r('c', '2026-12-01T10:00:00Z'), r('a', '2026-12-01T10:00:00Z')], [r('b', '2026-12-01T10:00:00Z')]];
    expect(mergePages(pages).map((x) => x.id)).toEqual(['a', 'b', 'c']);
  });

  it('keeps the first copy seen when two copies have the same updatedAt', () => {
    const pages = [[r('a', '2026-12-01T10:00:00Z', 'first')], [r('a', '2026-12-01T10:00:00Z', 'second')]];
    expect(mergePages(pages)).toEqual([r('a', '2026-12-01T10:00:00Z', 'first')]);
  });

  it('compares timestamps as instants, not as strings', () => {
    // 10:30+01:00 is 09:30Z, which is earlier than 10:00Z.
    const pages = [[r('a', '2026-12-01T10:30:00+01:00')], [r('b', '2026-12-01T10:00:00Z')]];
    expect(mergePages(pages).map((x) => x.id)).toEqual(['b', 'a']);
  });

  it('does not change the input', () => {
    const pages = [[r('b', '2026-12-01T09:00:00Z'), r('a', '2026-12-01T10:00:00Z')]];
    const copy = structuredClone(pages);
    mergePages(pages);
    expect(pages).toEqual(copy);
  });
});
