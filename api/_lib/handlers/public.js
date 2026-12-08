import { BehestError } from '../../../core/errors.js';
import { publicReceipt, verifyReceiptHash } from '../../../core/receipt.js';
import { runCheck } from '../check.js';
import { agentKeyAgent, requireAgentKey } from '../auth.js';
import { json, readJson } from '../http.js';

export async function health({ deps }) {
  const [mcp, node] = await Promise.all([deps.probeMcp(), deps.probeNode()]);
  return json(200, { ok: mcp.reachable && node.reachable && Boolean(deps.store), network: deps.network, mcp, node, store: deps.store?.kind ?? 'not configured' });
}

export async function inbox({ request, deps }) {
  const agentToken = await requireAgentKey(request, deps);
  const pending = (await deps.store.listBehests(agentToken)).filter((o) => o.status === 'queued' || o.status === 'delivered');
  await deps.store.markDelivered(agentToken, pending.map((o) => o.nonce));
  return json(200, { agentToken, orders: pending.map(({ body, signature, signer, createdAt }) => ({ body, signature, signer, createdAt })) });
}

export async function check({ request, deps }) {
  const keyAgent = await agentKeyAgent(request, deps);
  const input = await readJson(request);
  const agentToken = input.agentToken ?? keyAgent;
  if (typeof agentToken !== 'string' || !agentToken) throw new BehestError('BAD_REQUEST', 'agentToken is required');
  if (keyAgent && keyAgent !== agentToken) throw new BehestError('UNAUTHENTICATED', 'This agent key belongs to another agent');
  const result = await runCheck({ agentToken, instruction: input.instruction, signature: input.signature, signer: input.signer }, deps);
  return json(200, result);
}

export async function receipt({ params, deps }) {
  const rec = await deps.store.getReceipt(params.id);
  if (!rec) throw new BehestError('NOT_FOUND', 'No receipt with this id');
  return json(200, { receipt: publicReceipt(rec), hashValid: verifyReceiptHash(rec) });
}
