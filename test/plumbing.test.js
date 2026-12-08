import { describe, expect, it } from 'vitest';
import { evaluatePlumbing } from '../core/plumbing.js';

const agent = { agentToken: 'T', tokenId: '1', owner: 'OWNER', status: 'Active', agentUri: null };
const active = { active: true, status: 'Active', exists: true };

describe('core/plumbing (INV-1)', () => {
  it('passes an active agent with no card and returns the chain owner', () => {
    expect(evaluatePlumbing({ agent, active })).toMatchObject({ ok: true, owner: 'OWNER', checks: { hasCard: false, badge: null, card: null } });
  });

  it('fails a missing agent', () => {
    expect(evaluatePlumbing({ agent: null })).toMatchObject({ ok: false, reason: 'agent not found in registry', owner: null });
  });

  it('fails a revoked agent', () => {
    expect(evaluatePlumbing({ agent: { ...agent, status: 'Revoked' }, active: { active: false } }).ok).toBe(false);
  });

  it('requires a valid badge and matching card when a card is set', () => {
    const withCard = { ...agent, agentUri: 'https://x/card.json' };
    expect(evaluatePlumbing({ agent: withCard, active, badge: { badge_valid: true }, card: { match: true } }).ok).toBe(true);
    expect(evaluatePlumbing({ agent: withCard, active, badge: { badge_valid: false }, card: { match: true } }).reason).toBe('badge check failed');
    expect(evaluatePlumbing({ agent: withCard, active, badge: { badge_valid: true }, card: { match: null } }).reason).toBe('agent card hash does not match chain');
  });
});
