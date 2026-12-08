import { createSignatureVerifier } from '../../chain/signatures.js';
import { canonicalJson, hashOf } from '../../core/canonical.js';
import { createMemoryStore } from '../../store/memory.js';
import { handle } from '../../api/_lib/router.js';
import { createRateLimiter } from '../../api/_lib/rateLimit.js';
import { accountBook, makeTestAccount } from './accounts.js';
import { T0, iso } from './fixtures.js';

const BASE = 'https://behest.test';

export async function makeApiWorld({ limits } = {}) {
  const alice = await makeTestAccount();
  const bob = await makeTestAccount();
  const store = createMemoryStore();
  const agents = new Map([
    ['AgentA', { agentToken: 'AgentA', tokenId: '1', owner: alice.address, status: 'Active', agentUri: null }],
    ['AgentB', { agentToken: 'AgentB', tokenId: '2', owner: bob.address, status: 'Active', agentUri: null }],
  ]);
  const anchored = new Map();
  let now = T0;
  let ids = 0;
  const registry = {
    agentByToken: async (t) => agents.get(t) ?? null,
    agentsByOwner: async (owner) => [...agents.values()].filter((a) => a.owner === owner),
    plumbing: async (t) => ({ ok: Boolean(agents.get(t)), owner: agents.get(t)?.owner ?? null, checks: { exists: true, active: true }, agent: agents.get(t) }),
    anchoredMandateHash: async (tokenId) => anchored.get(tokenId) ?? null,
    buildSetMandate: async (tokenId, hash, sender) => ({ receive_name: 'CIS-8004.setMetadata', tokenId, hash, sender }),
  };
  const deps = {
    network: 'testnet',
    registry,
    store,
    verifySignature: createSignatureVerifier(accountBook([alice, bob])),
    readAnchoredHash: ({ agent }) => registry.anchoredMandateHash(agent.tokenId),
    rateLimit: createRateLimiter(limits ? { limits } : undefined),
    clock: () => now,
    newId: () => `id-${++ids}`,
    probeMcp: async () => ({ reachable: true }),
    probeNode: async () => ({ reachable: true }),
  };

  async function call(method, path, { body, cookie, key, ip = '1.1.1.1' } = {}) {
    const headers = { 'x-forwarded-for': ip };
    if (body !== undefined) headers['content-type'] = 'application/json';
    if (cookie) headers.cookie = cookie;
    if (key) headers.authorization = `Bearer ${key}`;
    const res = await handle(new Request(BASE + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) }), deps);
    return { status: res.status, body: await res.json(), headers: res.headers };
  }

  async function signIn(account) {
    const ch = await call('POST', '/api/auth/challenge', { body: { account: account.address } });
    const signature = await account.signText(ch.body.message);
    const res = await call('POST', '/api/auth/verify', { body: { account: account.address, nonce: ch.body.nonce, signature } });
    return res.headers.get('set-cookie')?.split(';')[0];
  }

  async function signed(account, body) {
    return { body, signature: await account.signText(canonicalJson(body)) };
  }

  function mandateFor(agentToken, owner, over = {}) {
    return { type: 'mandate', agent: agentToken, owner, allowedActions: ['buy'], allowedCounterparties: ['data-shop'], perActionCapCents: 500, totalCapCents: 2000, expiresAt: iso(T0 + 24 * 3600 * 1000), checkInIntervalSec: 3600, issuedAt: iso(T0), nonce: `m-${agentToken}`, ...over };
  }

  return {
    alice, bob, store, deps, agents, anchored, call, signIn, signed, mandateFor, hashOf,
    setNow: (ms) => (now = ms),
    now: () => now,
  };
}
