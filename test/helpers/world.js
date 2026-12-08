import { createSignatureVerifier } from '../../chain/signatures.js';
import { createMemoryStore } from '../../store/memory.js';
import { accountBook, makeTestAccount } from './accounts.js';
import { AGENT, T0, mandateRecord } from './fixtures.js';

export async function makeWorld() {
  const owner = await makeTestAccount();
  const stranger = await makeTestAccount();
  const store = createMemoryStore();
  const chain = { owner: owner.address, anchored: null, down: false };
  let ids = 0;
  let now = T0 + 2 * 60 * 1000;
  const registry = {
    async plumbing(agentToken) {
      if (chain.down) throw new Error('MCP unreachable');
      return { ok: true, owner: chain.owner, checks: { exists: true, active: true }, agent: { agentToken, tokenId: '1' } };
    },
  };
  const deps = {
    registry,
    store,
    verifySignature: createSignatureVerifier(accountBook([owner, stranger])),
    readAnchoredHash: async () => chain.anchored,
    clock: () => now,
    newId: () => `rcpt-${++ids}`,
  };
  const mandate = mandateRecord(owner.address);
  mandate.signature = await owner.signBody(mandate.body);
  await store.insertMandate(mandate);
  chain.anchored = mandate.hash;
  return { owner, stranger, store, chain, deps, mandate, agentToken: AGENT, setNow: (ms) => (now = ms), now: () => now };
}
