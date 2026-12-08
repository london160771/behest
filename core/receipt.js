import { hashOf } from './canonical.js';

export function instructionHash(instruction) {
  return hashOf({ body: instruction.body ?? null, text: instruction.text ?? null, signature: instruction.signature ?? null, signer: instruction.signer ?? null });
}

export function buildReceipt({ id, agentToken, facts, decision, at }) {
  const body = facts.instruction.body;
  const receipt = {
    id,
    agentToken,
    owner: facts.chain?.plumbing?.owner ?? null,
    mandateHash: typeof body?.mandate === 'string' ? body.mandate : null,
    instructionHash: instructionHash(facts.instruction),
    signed: Boolean(facts.instruction.signature),
    signer: facts.instruction.signer ?? null,
    decision: decision.decision,
    code: decision.code,
    reason: decision.reason,
    plumbing: facts.chain?.plumbing?.checks ?? null,
    at,
  };
  return { ...receipt, receiptHash: hashOf(receipt) };
}

export function verifyReceiptHash(receipt) {
  const { receiptHash, ...rest } = receipt;
  return hashOf(rest) === receiptHash;
}

export function publicReceipt(receipt) {
  const { owner: _owner, signer: _signer, ...rest } = receipt;
  return rest;
}
