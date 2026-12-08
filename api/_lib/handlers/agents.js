import { BehestError } from '../../../core/errors.js';
import { liveStatus } from '../../../core/mandateState.js';
import { AGENT_KEY_PREFIX, MAX_TEXT_LENGTH } from '../../../config/app.js';
import { requireOwner, requireSession } from '../auth.js';
import { json, readJson } from '../http.js';
import { hashSecret, newPublicId, newSecret } from '../secrets.js';

async function mandateSummary(store, agentToken, now) {
  const mandate = await store.latestMandate(agentToken);
  if (!mandate) return null;
  const revoked = await store.isRevoked(agentToken, mandate.hash);
  const lastCheckinAt = await store.lastCheckinAt(agentToken, mandate.hash);
  return { hash: mandate.hash, body: mandate.body, spentCents: mandate.spentCents, createdAt: mandate.createdAt, status: liveStatus(mandate, { revoked, lastCheckinAt, now }), lastCheckinAt: lastCheckinAt && new Date(lastCheckinAt).toISOString() };
}

export async function myAgents({ request, deps }) {
  const { account } = await requireSession(request, deps);
  const agents = await deps.registry.agentsByOwner(account);
  const now = deps.clock();
  const rows = await Promise.all(agents.map(async (a) => ({ ...a, mandate: await mandateSummary(deps.store, a.agentToken, now) })));
  return json(200, { account, agents: rows });
}

export async function agentDetail({ request, params, deps }) {
  const { agent } = await requireOwner(request, params.token, deps);
  const [plumbing, anchoredHash, mandate, keys, orders, records] = await Promise.all([
    deps.registry.plumbing(agent.agentToken),
    deps.registry.anchoredMandateHash(agent.tokenId),
    mandateSummary(deps.store, agent.agentToken, deps.clock()),
    deps.store.listAgentKeys(agent.agentToken),
    deps.store.listBehests(agent.agentToken),
    deps.store.listRecords(agent.agentToken),
  ]);
  const { agent: _agent, ...plumbingFacts } = plumbing;
  const anchored = Boolean(mandate && anchoredHash === mandate.hash);
  const anchorPayload = mandate && !anchored ? await deps.registry.buildSetMandate(agent.tokenId, mandate.hash, agent.owner).catch(() => null) : null;
  return json(200, { agent, plumbing: plumbingFacts, anchoredHash, anchored, anchorPayload, mandate, keys, orders, records });
}

export async function createKey({ request, params, deps }) {
  const { agent } = await requireOwner(request, params.token, deps);
  const { label } = await readJson(request);
  if (typeof label !== 'string' || !label.trim() || label.length > MAX_TEXT_LENGTH) throw new BehestError('BAD_REQUEST', 'label is required');
  const key = newSecret(AGENT_KEY_PREFIX);
  const rec = { id: newPublicId(), keyHash: hashSecret(key), agentToken: agent.agentToken, label: label.trim(), createdAt: new Date(deps.clock()).toISOString() };
  await deps.store.insertAgentKey(rec);
  return json(201, { id: rec.id, label: rec.label, key, note: 'Shown once. Store it in your agent’s secrets.' });
}

export async function deleteKey({ request, params, deps }) {
  const { agent } = await requireOwner(request, params.token, deps);
  if (!(await deps.store.revokeAgentKey(agent.agentToken, params.id, new Date(deps.clock()).toISOString()))) throw new BehestError('NOT_FOUND', 'No active key with this id');
  return json(200, { ok: true });
}

export async function listReceipts({ request, params, deps }) {
  const { agent } = await requireOwner(request, params.token, deps);
  return json(200, { receipts: await deps.store.listReceipts(agent.agentToken) });
}

export async function alibi({ request, params, url, deps }) {
  const { agent } = await requireOwner(request, params.token, deps);
  const q = Object.fromEntries(['action', 'counterparty', 'amountCents'].map((k) => [k, url.searchParams.get(k)]).filter(([, v]) => v));
  if (Object.keys(q).length === 0) throw new BehestError('BAD_REQUEST', 'Give at least one of action, counterparty, amountCents');
  const orders = await deps.store.listBehests(agent.agentToken);
  const matches = orders.filter((o) => Object.entries(q).every(([k, v]) => String(o.body[k]) === v));
  const statement = matches.length ? `${matches.length} signed behest(s) from the owner match this action.` : 'No signed behest from the owner exists for this action.';
  return json(200, { query: q, matches, statement });
}
