import { BehestError } from '../../core/errors.js';
import { SESSION_COOKIE } from '../../config/app.js';
import { bearer, cookie } from './http.js';
import { hashSecret } from './secrets.js';

export async function requireSession(request, { store, clock }) {
  const token = cookie(request, SESSION_COOKIE);
  if (!token) throw new BehestError('UNAUTHENTICATED', 'Sign in with your Concordium wallet');
  const session = await store.getSession(hashSecret(token), new Date(clock()).toISOString());
  if (!session) throw new BehestError('UNAUTHENTICATED', 'Session expired; sign in again');
  return { account: session.account, tokenHash: session.tokenHash };
}

export async function requireOwner(request, agentToken, deps) {
  const session = await requireSession(request, deps);
  const agent = await deps.registry.agentByToken(agentToken);
  if (!agent) throw new BehestError('NOT_FOUND', `No agent ${agentToken} in the registry`);
  if (agent.owner !== session.account) throw new BehestError('NOT_OWNER', 'This account is not the on-chain owner of the agent');
  return { session, agent };
}

export async function agentKeyAgent(request, { store }) {
  const key = bearer(request);
  if (!key) return null;
  const rec = await store.findAgentKey(hashSecret(key));
  if (!rec) throw new BehestError('UNAUTHENTICATED', 'Agent key is wrong or revoked');
  return rec.agentToken;
}

export async function requireAgentKey(request, deps) {
  const agentToken = await agentKeyAgent(request, deps);
  if (!agentToken) throw new BehestError('UNAUTHENTICATED', 'Send the agent key as Authorization: Bearer <key>');
  return agentToken;
}
