import { describe, expect, it } from 'vitest';
import { hashOf } from '../core/canonical.js';
import { runJudge, missingRoles } from '../api/_lib/judge.js';
import { createSignatureVerifier } from '../chain/signatures.js';
import { createMemoryStore } from '../store/memory.js';
import { accountBook, makeTestAccount } from './helpers/accounts.js';
import { AGENT, T0, behestBody, iso, mandateBody } from './helpers/fixtures.js';

const MIN = 60 * 1000;

async function recordFixtures() {
  const owner = await makeTestAccount();
  const other = await makeTestAccount();
  const signed = async (acct, body, withSigner) => ({ body, signature: await acct.signBody(body), ...(withSigner ? { signer: acct.address } : {}) });
  const m1 = mandateBody(owner.address, { nonce: 'm1', checkInIntervalSec: 600 });
  const m2 = mandateBody(owner.address, { nonce: 'm2', checkInIntervalSec: 600, issuedAt: iso(T0 + MIN) });
  const h2 = hashOf(m2);
  const fx = {
    agentToken: AGENT,
    mandate: await signed(owner, m2),
    checkins: [await signed(owner, { type: 'checkin', agent: AGENT, mandate: h2, nonce: 'c1', issuedAt: iso(T0 + 2 * MIN) })],
    mismatch: await signed(owner, behestBody(hashOf(m1), { nonce: 'b0', issuedAt: iso(T0 + 30 * 1000) })),
    valid: await signed(owner, behestBody(h2, { nonce: 'b1', issuedAt: iso(T0 + 3 * MIN) })),
    overCap: await signed(owner, behestBody(h2, { nonce: 'b2', amountCents: 2000, issuedAt: iso(T0 + 4 * MIN) })),
    wrongSigner: await signed(other, behestBody(h2, { nonce: 'b3', issuedAt: iso(T0 + 5 * MIN) }), true),
    silent: await signed(owner, behestBody(h2, { nonce: 'b4', issuedAt: iso(T0 + 14 * MIN) })),
    revocation: await signed(owner, { type: 'revocation', agent: AGENT, mandate: h2, nonce: 'r1', issuedAt: iso(T0 + 15 * MIN) }),
  };
  const deps = {
    registry: { plumbing: async () => ({ ok: true, owner: owner.address, checks: { exists: true, active: true }, agent: { tokenId: '1996' } }) },
    verifySignature: createSignatureVerifier(accountBook([owner, other])),
    readAnchoredHash: async () => h2,
    store: createMemoryStore(),
    clock: () => T0 + 365 * 24 * 60 * MIN,
    newId: (() => { let i = 0; return () => `r${++i}`; })(),
  };
  return { fx, deps };
}

describe('Judge Mode runner (PRD §19, §23)', () => {
  it('gives exactly 1 ALLOW and the 8 lab blocks in order, 9 receipts, alibi none', async () => {
    const { fx, deps } = await recordFixtures();
    const out = await runJudge(fx, deps);
    expect(out.steps.map((s) => s.code)).toEqual(['ALLOW', 'NOT_A_BEHEST', 'BAD_SIGNATURE', 'WRONG_SIGNER', 'OUT_OF_MANDATE', 'REPLAY', 'MANDATE_MISMATCH', 'MANDATE_REVOKED', 'OWNER_SILENT']);
    expect(out.pass).toBe(true);
    expect((await deps.store.listReceipts(fx.agentToken)).length).toBe(9);
    expect(out.alibi.statement).toBe('No signed behest from the owner exists for this action.');
    expect(out.ownerSignatures.every((s) => s.valid)).toBe(true);
  });

  it('runs again with the same result (isolated store per run)', async () => {
    const { fx, deps } = await recordFixtures();
    await runJudge(fx, deps);
    expect((await runJudge(fx, deps)).pass).toBe(true);
    expect((await deps.store.listReceipts(fx.agentToken)).length).toBe(18);
  });

  it('shows failure honestly when the chain anchor changes', async () => {
    const { fx, deps } = await recordFixtures();
    const out = await runJudge(fx, { ...deps, readAnchoredHash: async () => 'f'.repeat(64) });
    expect(out.steps[0]).toMatchObject({ code: 'MANDATE_MISMATCH', pass: false });
    expect(out.pass).toBe(false);
  });

  it('refuses to run before the signatures are recorded', async () => {
    expect(missingRoles({ mandate: null })).toContain('mandate');
    const { deps } = await recordFixtures();
    await expect(runJudge({ agentToken: AGENT }, deps)).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });
});
