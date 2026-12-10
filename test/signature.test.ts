import { describe, expect, it } from 'vitest';
import { sign, verifySignature } from '../src/lib/signature.js';

describe('signature', () => {
  const body = '{"deliveryId":"dlv_1"}';
  const now = 1_765_000_000;

  it('accepts a valid signature', () => {
    expect(verifySignature(body, sign(body, 'secret', now), 'secret', { now })).toBe(true);
  });

  it('rejects a changed body, a wrong secret and a missing header', () => {
    const header = sign(body, 'secret', now);
    expect(verifySignature(body + ' ', header, 'secret', { now })).toBe(false);
    expect(verifySignature(body, header, 'other', { now })).toBe(false);
    expect(verifySignature(body, undefined, 'secret', { now })).toBe(false);
  });

  it('rejects a signature older than the tolerance', () => {
    const header = sign(body, 'secret', now - 301);
    expect(verifySignature(body, header, 'secret', { now })).toBe(false);
  });
});
