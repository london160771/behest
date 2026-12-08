import { describe, expect, it } from 'vitest';
import { validate } from '../core/schemas.js';
import { behestBody, formatCents, mandateBody, signalBody } from '../web/src/lib/bodies.js';

const now = Date.parse('2026-12-08T10:00:00.000Z');
const HASH = 'b'.repeat(64);

describe('web bodies match the server schemas', () => {
  it('builds a valid mandate from the form', () => {
    const form = { actions: 'buy, subscribe', counterparties: 'data-shop', perActionCapCents: '500', totalCapCents: '2000', expiresInHours: '24', checkInMinutes: '60' };
    const body = mandateBody({ agent: 'A', owner: 'O', form, now, nonce: 'n' });
    expect(validate('mandate', body)).toEqual({ ok: true, errors: [] });
    expect(body).toMatchObject({ allowedActions: ['buy', 'subscribe'], checkInIntervalSec: 3600, expiresAt: '2026-12-09T10:00:00.000Z' });
  });

  it('rejects a float amount typed into the form (INV-9)', () => {
    expect(validate('behest', behestBody({ agent: 'A', mandate: HASH, form: { action: 'buy', counterparty: 'x', amountCents: '5.5' }, now, nonce: 'n' })).ok).toBe(false);
  });

  it('builds valid behests, check-ins and revocations', () => {
    expect(validate('behest', behestBody({ agent: 'A', mandate: HASH, form: { action: 'buy', counterparty: 'data-shop', amountCents: '500' }, now, nonce: 'n' })).ok).toBe(true);
    expect(validate('checkin', signalBody('checkin', { agent: 'A', mandate: HASH, now, nonce: 'n' })).ok).toBe(true);
    expect(validate('revocation', signalBody('revocation', { agent: 'A', mandate: HASH, now, nonce: 'n' })).ok).toBe(true);
  });

  it('formats integer cents as dollars for display, without floats', () => {
    expect(formatCents(500)).toBe('$5.00');
    expect(formatCents(20005)).toBe('$200.05');
  });
});
