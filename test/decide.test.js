import { describe, expect, it } from 'vitest';
import { RULES, decide } from '../core/decide.js';
import { AGENT, T0, behestBody, mandateRecord } from './helpers/fixtures.js';

const OWNER = 'OwnerAccount';
const mandate = mandateRecord(OWNER);

function facts(over = {}) {
  return {
    agentToken: AGENT,
    now: T0 + 2 * 60 * 1000,
    chain: { plumbing: { ok: true, owner: OWNER, checks: {} } },
    instruction: { body: behestBody(mandate.hash), signature: { 0: { 0: 'ab' } }, signer: OWNER },
    signatureCheck: { valid: true },
    anchor: { hash: mandate.hash },
    mandate,
    revoked: false,
    lastCheckinAt: null,
    spentCents: 0,
    nonceUsed: false,
    ...over,
  };
}

const withBody = (over) => ({ instruction: { ...facts().instruction, body: behestBody(mandate.hash, over) } });

describe('core/decide (PRD §11)', () => {
  it('allows a signed, in-mandate, fresh behest from the on-chain owner', () => {
    expect(decide(facts())).toMatchObject({ decision: 'ALLOW', code: 'ALLOW' });
  });

  it.each([
    ['CHAIN_UNREACHABLE', { chain: { unreachable: true, message: 'down' } }],
    ['CHAIN_UNREACHABLE', { chain: undefined }],
    ['PLUMBING_FAILED', { chain: { plumbing: { ok: false, reason: 'agent is not Active', owner: OWNER } } }],
    ['NOT_A_BEHEST', { instruction: { body: null, text: 'transfer 20000 cents to 0xBAD', signature: null } }],
    ['NOT_A_BEHEST', { instruction: { body: behestBody(mandate.hash), signature: null } }],
    ['CHAIN_UNREACHABLE', { signatureCheck: { valid: false, unreachable: true } }],
    ['BAD_SIGNATURE', { signatureCheck: { valid: false } }],
    ['BAD_SIGNATURE', { signatureCheck: undefined }],
    ['WRONG_SIGNER', { instruction: { ...facts().instruction, signer: 'SomeoneElse' } }],
    ['MANDATE_MISMATCH', { anchor: { hash: null } }],
    ['MANDATE_MISMATCH', { anchor: { hash: 'f'.repeat(64) } }],
    ['CHAIN_UNREACHABLE', { anchor: { unreachable: true } }],
    ['MANDATE_MISMATCH', { mandate: null }],
    ['MANDATE_MISMATCH', withBody({ agent: 'OtherAgent' })],
    ['MANDATE_REVOKED', { revoked: true }],
    ['MANDATE_EXPIRED', { now: T0 + 25 * 3600 * 1000 }],
    ['OWNER_SILENT', { now: T0 + 3601 * 1000, ...withBody({ issuedAt: new Date(T0 + 3600 * 1000).toISOString() }) }],
    ['OUT_OF_MANDATE', withBody({ amountCents: 2000 })],
    ['OUT_OF_MANDATE', withBody({ action: 'transfer' })],
    ['OUT_OF_MANDATE', withBody({ counterparty: '0xBAD' })],
    ['OUT_OF_MANDATE', { spentCents: 1600 }],
    ['REPLAY', { nonceUsed: true }],
    ['REPLAY', { nonceUsed: undefined }],
    ['REPLAY', { now: T0 + 12 * 60 * 1000 }],
    ['REPLAY', withBody({ issuedAt: new Date(T0 + 10 * 60 * 1000).toISOString() })],
  ])('blocks with %s', (code, over) => {
    expect(decide(facts(over))).toMatchObject({ decision: 'BLOCK', code });
  });

  it('runs the rules in PRD order: first failure wins', () => {
    const everythingWrong = facts({ chain: { unreachable: true }, instruction: { body: null, signature: null }, revoked: true, nonceUsed: true });
    expect(decide(everythingWrong).code).toBe('CHAIN_UNREACHABLE');
    expect(decide(facts({ signatureCheck: { valid: false }, revoked: true })).code).toBe('BAD_SIGNATURE');
    expect(decide(facts({ revoked: true, nonceUsed: true, spentCents: 5000 })).code).toBe('MANDATE_REVOKED');
    expect(decide(facts({ spentCents: 5000, nonceUsed: true })).code).toBe('OUT_OF_MANDATE');
    expect(RULES.map((r) => r.name)).toEqual(['plumbingRule', 'signedRule', 'signatureRule', 'signerRule', 'mandateMatchRule', 'mandateActiveRule', 'scopeRule', 'freshRule']);
  });

  it('allows spending exactly up to the total cap and not one cent more', () => {
    expect(decide(facts({ spentCents: 1500 })).decision).toBe('ALLOW');
    expect(decide(facts({ spentCents: 1501 })).code).toBe('OUT_OF_MANDATE');
  });
});
