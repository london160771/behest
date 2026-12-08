import { expect, it } from 'vitest';

export function storeContract(makeStore) {
  const rec = (over = {}) => ({ hash: `h-${Math.random()}`, agentToken: 'A', owner: 'O', body: {}, status: 'SIGNED', createdAt: '2026-12-08T10:00:00.000Z', ...over });

  it('enforces nonce uniqueness through the index', async () => {
    const store = await makeStore();
    const nonce = `n-${Math.random()}`;
    const results = await Promise.all([1, 2, 3].map(() => store.consumeNonce('A', nonce, 'now')));
    expect(results.filter(Boolean)).toHaveLength(1);
    expect(await store.isNonceUsed('A', nonce)).toBe(true);
  });

  it('adds spend atomically up to the cap', async () => {
    const store = await makeStore();
    const m = rec();
    await store.insertMandate(m);
    const results = await Promise.all([1, 2, 3].map(() => store.addSpend('A', m.hash, 500, 1000)));
    expect(results.filter(Boolean)).toHaveLength(2);
    expect((await store.getMandate('A', m.hash)).spentCents).toBe(1000);
  });

  it('scopes reads by agentToken', async () => {
    const store = await makeStore();
    const m = rec();
    await store.insertMandate(m);
    expect(await store.getMandate('B', m.hash)).toBeNull();
    expect(await store.insertMandate(m)).toBe(false);
  });

  it('returns the latest check-in and revocation per mandate', async () => {
    const store = await makeStore();
    const hash = `h-${Math.random()}`;
    await store.insertCheckin({ agentToken: 'A', mandateHash: hash, at: '2026-12-08T10:00:00.000Z' });
    await store.insertCheckin({ agentToken: 'A', mandateHash: hash, at: '2026-12-08T11:00:00.000Z' });
    expect(await store.lastCheckinAt('A', hash)).toBe(Date.parse('2026-12-08T11:00:00.000Z'));
    expect(await store.isRevoked('A', hash)).toBe(false);
    expect(await store.insertRevocation({ agentToken: 'A', mandateHash: hash })).toBe(true);
    expect(await store.insertRevocation({ agentToken: 'A', mandateHash: hash })).toBe(false);
    expect(await store.isRevoked('A', hash)).toBe(true);
  });
}
