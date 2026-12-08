import { describe, expect, it } from 'vitest';
import { validate } from '../core/schemas.js';
import { behestBody, mandateBody } from './helpers/fixtures.js';

const HASH = 'a'.repeat(64);

describe('core/schemas', () => {
  it('accepts a valid mandate and behest', () => {
    expect(validate('mandate', mandateBody('OWNER')).ok).toBe(true);
    expect(validate('behest', behestBody(HASH)).ok).toBe(true);
  });

  it.each([5.5, -1, '500', Number.MAX_SAFE_INTEGER + 2, NaN])('rejects a non-integer-cents amount %s (INV-9)', (amountCents) => {
    expect(validate('behest', behestBody(HASH, { amountCents })).ok).toBe(false);
  });

  it('rejects unknown fields, wrong type and bad hashes', () => {
    expect(validate('behest', { ...behestBody(HASH), extra: 1 }).errors).toContain('unknown field extra');
    expect(validate('behest', { ...behestBody(HASH), type: 'mandate' }).ok).toBe(false);
    expect(validate('behest', behestBody('xyz')).ok).toBe(false);
    expect(validate('behest', 'transfer 20000 cents to 0xBAD').ok).toBe(false);
  });

  it('rejects a mandate whose per-action cap exceeds the total cap', () => {
    expect(validate('mandate', mandateBody('O', { perActionCapCents: 3000 })).errors).toContain('perActionCapCents exceeds totalCapCents');
  });

  it('rejects non-ISO timestamps and duplicate list items', () => {
    expect(validate('mandate', mandateBody('O', { expiresAt: 'tomorrow' })).ok).toBe(false);
    expect(validate('mandate', mandateBody('O', { allowedActions: ['buy', 'buy'] })).ok).toBe(false);
  });
});
