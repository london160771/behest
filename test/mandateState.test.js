import { describe, expect, it } from 'vitest';
import { canTransition, liveStatus, transition } from '../core/mandateState.js';
import { T0, mandateRecord } from './helpers/fixtures.js';

describe('core/mandateState', () => {
  it('allows the PRD §11 path and its loops', () => {
    expect(['SIGNED', 'ANCHORED', 'ACTIVE', 'SILENT', 'ACTIVE', 'REVOKED'].reduce((s, next) => transition(s, next), 'DRAFT')).toBe('REVOKED');
  });

  it('throws on illegal transitions', () => {
    expect(() => transition('DRAFT', 'ACTIVE')).toThrow('Illegal mandate transition DRAFT → ACTIVE');
    expect(() => transition('REVOKED', 'ACTIVE')).toThrow();
    expect(canTransition('EXPIRED', 'ACTIVE')).toBe(false);
  });

  it('computes live status from revocation, expiry and check-ins', () => {
    const m = { ...mandateRecord('O'), status: 'ANCHORED' };
    expect(liveStatus(m, { revoked: false, lastCheckinAt: null, now: T0 + 1000 })).toBe('ACTIVE');
    expect(liveStatus(m, { revoked: false, lastCheckinAt: null, now: T0 + 3601 * 1000 })).toBe('SILENT');
    expect(liveStatus(m, { revoked: false, lastCheckinAt: T0 + 3600 * 1000, now: T0 + 3601 * 1000 })).toBe('ACTIVE');
    expect(liveStatus(m, { revoked: true, now: T0 })).toBe('REVOKED');
    expect(liveStatus(m, { revoked: false, now: T0 + 25 * 3600 * 1000 })).toBe('EXPIRED');
  });
});
