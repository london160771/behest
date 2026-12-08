import { hashOf } from '../../core/canonical.js';

export const T0 = Date.parse('2026-12-08T10:00:00.000Z');
export const iso = (ms) => new Date(ms).toISOString();
export const AGENT = 'AgentTokenA';

export function mandateBody(owner, over = {}) {
  return {
    type: 'mandate',
    agent: AGENT,
    owner,
    allowedActions: ['buy'],
    allowedCounterparties: ['data-shop'],
    perActionCapCents: 500,
    totalCapCents: 2000,
    expiresAt: iso(T0 + 24 * 3600 * 1000),
    checkInIntervalSec: 3600,
    issuedAt: iso(T0),
    nonce: 'mandate-1',
    ...over,
  };
}

export function behestBody(mandateHash, over = {}) {
  return {
    type: 'behest',
    agent: AGENT,
    mandate: mandateHash,
    action: 'buy',
    counterparty: 'data-shop',
    amountCents: 500,
    nonce: 'behest-1',
    issuedAt: iso(T0 + 60 * 1000),
    ...over,
  };
}

export function mandateRecord(owner, over = {}) {
  const body = mandateBody(owner, over);
  return { hash: hashOf(body), agentToken: body.agent, owner, body, signature: { 0: { 0: 'aa' } }, status: 'SIGNED', createdAt: body.issuedAt, spentCents: 0 };
}
