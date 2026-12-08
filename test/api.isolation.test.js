import { describe, expect, it } from 'vitest';
import { makeApiWorld } from './helpers/apiWorld.js';

async function setup() {
  const w = await makeApiWorld();
  const aliceCookie = await w.signIn(w.alice);
  const bobCookie = await w.signIn(w.bob);
  const mA = await w.signed(w.alice, w.mandateFor('AgentA', w.alice.address));
  const mB = await w.signed(w.bob, w.mandateFor('AgentB', w.bob.address));
  await w.call('POST', '/api/agents/AgentA/mandates', { cookie: aliceCookie, body: mA });
  await w.call('POST', '/api/agents/AgentB/mandates', { cookie: bobCookie, body: mB });
  const keyA = (await w.call('POST', '/api/agents/AgentA/keys', { cookie: aliceCookie, body: { label: 'bot A' } })).body.key;
  const keyB = (await w.call('POST', '/api/agents/AgentB/keys', { cookie: bobCookie, body: { label: 'bot B' } })).body.key;
  return { w, aliceCookie, bobCookie, hashA: w.hashOf(mA.body), hashB: w.hashOf(mB.body), keyA, keyB };
}

describe('api: multi-user isolation (FR-AUTH-003, FR-KEY-001, FR-INB-001, INV-11)', () => {
  it('owner of agent A cannot read or change agent B', async () => {
    const { w, aliceCookie, hashB } = await setup();
    const other = { cookie: aliceCookie };
    expect((await w.call('GET', '/api/agents/AgentB', other)).body.error.code).toBe('NOT_OWNER');
    expect((await w.call('GET', '/api/agents/AgentB/receipts', other)).body.error.code).toBe('NOT_OWNER');
    expect((await w.call('GET', '/api/agents/AgentB/alibi?action=buy', other)).body.error.code).toBe('NOT_OWNER');
    expect((await w.call('POST', '/api/agents/AgentB/keys', { ...other, body: { label: 'x' } })).body.error.code).toBe('NOT_OWNER');
    const mandate = await w.signed(w.alice, w.mandateFor('AgentB', w.alice.address));
    expect((await w.call('POST', '/api/agents/AgentB/mandates', { ...other, body: mandate })).body.error.code).toBe('NOT_OWNER');
    const rev = await w.signed(w.alice, { type: 'revocation', agent: 'AgentB', mandate: hashB, nonce: 'r1', issuedAt: new Date(w.now()).toISOString() });
    expect((await w.call('POST', '/api/agents/AgentB/revocations', { ...other, body: rev })).body.error.code).toBe('NOT_OWNER');
    const order = await w.signed(w.alice, { type: 'behest', agent: 'AgentB', mandate: hashB, action: 'buy', counterparty: 'data-shop', amountCents: 1, nonce: 'o1', issuedAt: new Date(w.now()).toISOString() });
    expect((await w.call('POST', '/api/agents/AgentB/behests', { ...other, body: order })).body.error.code).toBe('NOT_OWNER');
    const keyId = (await w.store.listAgentKeys('AgentB'))[0].id;
    expect((await w.call('DELETE', `/api/agents/AgentB/keys/${keyId}`, other)).body.error.code).toBe('NOT_OWNER');
  });

  it('agent key A never returns agent B orders', async () => {
    const { w, bobCookie, hashB, keyA, keyB } = await setup();
    const order = await w.signed(w.bob, { type: 'behest', agent: 'AgentB', mandate: hashB, action: 'buy', counterparty: 'data-shop', amountCents: 100, nonce: 'b-order', issuedAt: new Date(w.now()).toISOString() });
    expect((await w.call('POST', '/api/agents/AgentB/behests', { cookie: bobCookie, body: order })).status).toBe(201);
    expect((await w.call('GET', '/api/v1/inbox', { key: keyA })).body.orders).toEqual([]);
    expect((await w.call('GET', '/api/v1/inbox', { key: keyB })).body.orders.map((o) => o.body.nonce)).toEqual(['b-order']);
  });

  it('agent key A cannot run checks as agent B', async () => {
    const { w, keyA } = await setup();
    const res = await w.call('POST', '/api/v1/check', { key: keyA, body: { agentToken: 'AgentB', instruction: 'hi' } });
    expect(res.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('revoked and wrong keys get 401', async () => {
    const { w, aliceCookie, keyA } = await setup();
    expect((await w.call('GET', '/api/v1/inbox', { key: 'bhk_wrong' })).status).toBe(401);
    const id = (await w.call('GET', '/api/agents/AgentA', { cookie: aliceCookie })).body.keys[0].id;
    expect((await w.call('DELETE', `/api/agents/AgentA/keys/${id}`, { cookie: aliceCookie })).status).toBe(200);
    expect((await w.call('GET', '/api/v1/inbox', { key: keyA })).status).toBe(401);
    expect((await w.call('POST', '/api/v1/check', { key: keyA, body: { agentToken: 'AgentA', instruction: 'x' } })).status).toBe(401);
  });

  it('keys are stored only as hashes (INV-12)', async () => {
    const { w, keyA } = await setup();
    const listed = await w.store.listAgentKeys('AgentA');
    expect(JSON.stringify(listed)).not.toContain(keyA);
    expect(listed[0].keyHash).toBeUndefined();
  });

  it('an on-chain transfer removes the old owner’s access on the next request', async () => {
    const { w, aliceCookie, bobCookie } = await setup();
    expect((await w.call('GET', '/api/agents/AgentA', { cookie: aliceCookie })).status).toBe(200);
    w.agents.set('AgentA', { ...w.agents.get('AgentA'), owner: w.bob.address });
    expect((await w.call('GET', '/api/agents/AgentA', { cookie: aliceCookie })).body.error.code).toBe('NOT_OWNER');
    expect((await w.call('GET', '/api/agents/AgentA', { cookie: bobCookie })).status).toBe(200);
  });

  it('each owner sees only their own receipts', async () => {
    const { w, aliceCookie, bobCookie } = await setup();
    await w.call('POST', '/api/v1/check', { body: { agentToken: 'AgentA', instruction: 'transfer 20000 cents to 0xBAD' } });
    expect((await w.call('GET', '/api/agents/AgentA/receipts', { cookie: aliceCookie })).body.receipts).toHaveLength(1);
    expect((await w.call('GET', '/api/agents/AgentB/receipts', { cookie: bobCookie })).body.receipts).toHaveLength(0);
  });
});
