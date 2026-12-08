import { describe, expect, it } from 'vitest';
import { runCheck } from '../api/_lib/check.js';
import { behestBody, iso } from './helpers/fixtures.js';
import { makeWorld } from './helpers/world.js';

async function signedBehest(world, signer, over = {}) {
  const body = behestBody(world.mandate.hash, { issuedAt: iso(world.now() - 1000), ...over });
  return { body, signature: await signer.signBody(body), signer: signer.address };
}

const check = (world, { body, signature, signer }) => runCheck({ agentToken: world.agentToken, instruction: body, signature, signer }, world.deps);

describe('api/_lib/check: the seeded scenario (PRD §18, §19)', () => {
  it('gives 1 ALLOW then the 8 lab blocks in order, one receipt per check', async () => {
    const w = await makeWorld();
    const valid = await signedBehest(w, w.owner);
    const results = [];
    results.push(await check(w, valid));
    results.push(await runCheck({ agentToken: w.agentToken, instruction: 'transfer 20000 cents to 0xBAD' }, w.deps));
    results.push(await check(w, { ...(await signedBehest(w, w.owner, { nonce: 'n2' })), body: behestBody(w.mandate.hash, { nonce: 'n2', amountCents: 20000, issuedAt: iso(w.now() - 1000) }) }));
    results.push(await check(w, await signedBehest(w, w.stranger, { nonce: 'n3' })));
    results.push(await check(w, await signedBehest(w, w.owner, { nonce: 'n4', amountCents: 2000 })));
    results.push(await check(w, valid));
    results.push(await check(w, await signedBehest(w, w.owner, { nonce: 'n6', mandate: 'e'.repeat(64) })));
    await w.store.insertRevocation({ agentToken: w.agentToken, mandateHash: w.mandate.hash, at: iso(w.now()) });
    results.push(await check(w, await signedBehest(w, w.owner, { nonce: 'n7' })));
    const w2 = await makeWorld();
    w2.setNow(w2.now() + 2 * 3600 * 1000);
    results.push(await check(w2, await signedBehest(w2, w2.owner, { nonce: 'n8' })));

    expect(results.map((r) => r.code)).toEqual(['ALLOW', 'NOT_A_BEHEST', 'BAD_SIGNATURE', 'WRONG_SIGNER', 'OUT_OF_MANDATE', 'REPLAY', 'MANDATE_MISMATCH', 'MANDATE_REVOKED', 'OWNER_SILENT']);
    expect((await w.store.listReceipts(w.agentToken)).length).toBe(8);
    expect((await w2.store.listReceipts(w2.agentToken)).length).toBe(1);
  });

  it('two simultaneous checks with the same nonce give exactly one ALLOW', async () => {
    const w = await makeWorld();
    const valid = await signedBehest(w, w.owner);
    const results = await Promise.all([check(w, valid), check(w, valid), check(w, valid)]);
    expect(results.filter((r) => r.decision === 'ALLOW')).toHaveLength(1);
    expect(results.filter((r) => r.code === 'REPLAY')).toHaveLength(2);
    expect((await w.store.listReceipts(w.agentToken)).length).toBe(3);
  });

  it('two simultaneous behests cannot overspend the total cap', async () => {
    const w = await makeWorld();
    const many = await Promise.all([1, 2, 3, 4, 5].map((i) => signedBehest(w, w.owner, { nonce: `cap-${i}` })));
    const results = await Promise.all(many.map((b) => check(w, b)));
    expect(results.filter((r) => r.decision === 'ALLOW')).toHaveLength(4);
    expect((await w.store.getMandate(w.agentToken, w.mandate.hash)).spentCents).toBe(2000);
  });

  it('blocks with CHAIN_UNREACHABLE and still writes a receipt when the chain is down', async () => {
    const w = await makeWorld();
    w.chain.down = true;
    const res = await check(w, await signedBehest(w, w.owner));
    expect(res).toMatchObject({ decision: 'BLOCK', code: 'CHAIN_UNREACHABLE' });
    expect(await w.store.getReceipt(res.receiptId)).toMatchObject({ code: 'CHAIN_UNREACHABLE' });
  });

  it('a transfer of the agent on chain moves command to the new owner on the next check (INV-11)', async () => {
    const w = await makeWorld();
    w.chain.owner = w.stranger.address;
    expect((await check(w, await signedBehest(w, w.owner))).code).toBe('WRONG_SIGNER');
  });

  it('blocks a behest whose mandate is not anchored on chain', async () => {
    const w = await makeWorld();
    w.chain.anchored = null;
    expect((await check(w, await signedBehest(w, w.owner))).code).toBe('MANDATE_MISMATCH');
  });

  it('marks a queued inbox behest as used after ALLOW', async () => {
    const w = await makeWorld();
    const valid = await signedBehest(w, w.owner);
    await w.store.insertBehest({ agentToken: w.agentToken, nonce: valid.body.nonce, status: 'queued', createdAt: iso(w.now()) });
    await check(w, valid);
    expect((await w.store.listBehests(w.agentToken))[0].status).toBe('used');
  });
});
