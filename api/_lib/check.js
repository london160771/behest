import { canonicalJson } from '../../core/canonical.js';
import { decide } from '../../core/decide.js';
import { buildReceipt } from '../../core/receipt.js';
import { isBehestShape } from '../../core/schemas.js';

export function normalizeInstruction({ instruction, signature, signer }) {
  let body = instruction;
  let text = null;
  if (typeof instruction === 'string') {
    text = instruction;
    try {
      body = JSON.parse(instruction);
    } catch {
      body = null;
    }
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) body = null;
  return { body, text, signature: signature ?? null, signer: typeof signer === 'string' ? signer : null };
}

async function readChain(registry, agentToken) {
  try {
    return { plumbing: await registry.plumbing(agentToken) };
  } catch (e) {
    return { unreachable: true, message: e.message };
  }
}

async function readAnchor(readAnchoredHash, agent, mandate) {
  try {
    return { hash: await readAnchoredHash({ agent, mandate }) };
  } catch (e) {
    return { unreachable: true, message: e.message };
  }
}

async function gatherFacts(facts, { registry, verifySignature, readAnchoredHash, store }) {
  facts.chain = await readChain(registry, facts.agentToken);
  const owner = facts.chain.plumbing?.ok ? facts.chain.plumbing.owner : null;
  const { instruction } = facts;
  if (!owner || !instruction.signature || !isBehestShape(instruction.body)) return facts;
  instruction.signer = instruction.signer ?? owner;
  facts.signatureCheck = await verifySignature({ account: instruction.signer, message: canonicalJson(instruction.body), signature: instruction.signature });
  if (!facts.signatureCheck.valid || instruction.signer !== owner) return facts;
  const body = instruction.body;
  facts.mandate = await store.getMandate(facts.agentToken, body.mandate);
  facts.anchor = await readAnchor(readAnchoredHash, facts.chain.plumbing.agent, facts.mandate);
  if (!facts.mandate) return facts;
  facts.revoked = await store.isRevoked(facts.agentToken, body.mandate);
  facts.lastCheckinAt = await store.lastCheckinAt(facts.agentToken, body.mandate);
  facts.spentCents = facts.mandate.spentCents;
  facts.nonceUsed = await store.isNonceUsed(facts.agentToken, body.nonce);
  return facts;
}

async function commitAllow(decision, facts, store, at) {
  const body = facts.instruction.body;
  if (!(await store.consumeNonce(facts.agentToken, body.nonce, at))) return { decision: 'BLOCK', code: 'REPLAY', reason: 'Nonce already used' };
  if (!(await store.addSpend(facts.agentToken, body.mandate, body.amountCents, facts.mandate.body.totalCapCents))) {
    return { decision: 'BLOCK', code: 'OUT_OF_MANDATE', reason: 'Over the mandate total cap' };
  }
  await store.setBehestStatus(facts.agentToken, body.nonce, 'used');
  return decision;
}

export async function runCheck(input, deps) {
  const now = deps.clock();
  const at = new Date(now).toISOString();
  const facts = await gatherFacts({ agentToken: input.agentToken, instruction: normalizeInstruction(input), now }, deps);
  let decision = decide(facts);
  if (decision.decision === 'ALLOW') decision = await commitAllow(decision, facts, deps.store, at);
  const receipt = buildReceipt({ id: deps.newId(), agentToken: input.agentToken, facts, decision, at });
  await deps.store.insertReceipt(receipt);
  return { ...decision, receiptId: receipt.id, receiptHash: receipt.receiptHash, plumbing: receipt.plumbing };
}
