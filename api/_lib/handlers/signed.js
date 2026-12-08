import { canonicalJson, hashOf } from '../../../core/canonical.js';
import { BehestError } from '../../../core/errors.js';
import { validate } from '../../../core/schemas.js';
import { requireOwner } from '../auth.js';
import { json, readJson } from '../http.js';

async function signedBody(type, { request, params, deps }) {
  const { session, agent } = await requireOwner(request, params.token, deps);
  const { body, signature } = await readJson(request);
  const check = validate(type, body);
  if (!check.ok) throw new BehestError('BAD_REQUEST', `Invalid ${type}: ${check.errors.join(', ')}`);
  if (body.agent !== agent.agentToken) throw new BehestError('BAD_REQUEST', `${type} names a different agent`);
  const res = await deps.verifySignature({ account: session.account, message: canonicalJson(body), signature });
  if (res.unreachable) throw new BehestError('CHAIN_UNREACHABLE', res.message);
  if (!res.valid) throw new BehestError('BAD_SIGNATURE', `${type} signature does not verify against the owner’s on-chain keys`);
  return { session, agent, body, signature, at: new Date(deps.clock()).toISOString() };
}

async function knownMandate(store, agentToken, hash) {
  const mandate = await store.getMandate(agentToken, hash);
  if (!mandate) throw new BehestError('BAD_REQUEST', 'Unknown mandate for this agent');
  return mandate;
}

export async function createMandate(ctx) {
  const { session, agent, body, signature, at } = await signedBody('mandate', ctx);
  if (body.owner !== session.account) throw new BehestError('WRONG_SIGNER', 'Mandate owner must be the signed-in on-chain owner');
  const hash = hashOf(body);
  const stored = await ctx.deps.store.insertMandate({ hash, agentToken: agent.agentToken, owner: session.account, body, signature, status: 'SIGNED', anchoredTx: null, createdAt: at });
  if (!stored) throw new BehestError('REPLAY', 'This mandate is already stored');
  let anchorPayload = null;
  let anchorError = null;
  try {
    anchorPayload = await ctx.deps.registry.buildSetMandate(agent.tokenId, hash, session.account);
  } catch (e) {
    anchorError = e.toJSON ? e.toJSON() : { message: e.message };
  }
  return json(201, { hash, status: 'SIGNED', anchorPayload, anchorError });
}

export async function createCheckin(ctx) {
  const { agent, body, signature, at } = await signedBody('checkin', ctx);
  await knownMandate(ctx.deps.store, agent.agentToken, body.mandate);
  await ctx.deps.store.insertCheckin({ agentToken: agent.agentToken, mandateHash: body.mandate, body, signature, at });
  return json(201, { ok: true, at });
}

export async function createRevocation(ctx) {
  const { agent, body, signature, at } = await signedBody('revocation', ctx);
  await knownMandate(ctx.deps.store, agent.agentToken, body.mandate);
  if (!(await ctx.deps.store.insertRevocation({ agentToken: agent.agentToken, mandateHash: body.mandate, body, signature, at }))) {
    throw new BehestError('MANDATE_REVOKED', 'Mandate is already revoked');
  }
  await ctx.deps.store.setMandateStatus(agent.agentToken, body.mandate, 'REVOKED');
  return json(201, { ok: true, at });
}

export async function createBehest(ctx) {
  const { session, agent, body, signature, at } = await signedBody('behest', ctx);
  await knownMandate(ctx.deps.store, agent.agentToken, body.mandate);
  const rec = { nonce: body.nonce, agentToken: agent.agentToken, mandateHash: body.mandate, body, signature, signer: session.account, status: 'queued', createdAt: at };
  if (!(await ctx.deps.store.insertBehest(rec))) throw new BehestError('REPLAY', 'A behest with this nonce already exists');
  return json(201, { nonce: body.nonce, status: 'queued' });
}
