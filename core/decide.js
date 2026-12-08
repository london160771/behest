import { BEHEST_MAX_AGE_MS, CLOCK_SKEW_MS } from '../config/app.js';
import { isBehestShape } from './schemas.js';

const allow = () => ({ decision: 'ALLOW', code: 'ALLOW', reason: 'Signed by the on-chain owner, inside an active mandate' });
const block = (code, reason) => ({ decision: 'BLOCK', code, reason });

function plumbingRule({ chain }) {
  if (!chain || chain.unreachable) return block('CHAIN_UNREACHABLE', chain?.message || 'Concordium could not be read');
  if (!chain.plumbing?.ok || !chain.plumbing.owner) return block('PLUMBING_FAILED', chain.plumbing?.reason || 'registry check failed');
  return null;
}

function signedRule({ instruction }) {
  if (!instruction.signature || !isBehestShape(instruction.body)) return block('NOT_A_BEHEST', 'No owner signature on a behest: treated as data');
  return null;
}

function signatureRule({ signatureCheck }) {
  if (signatureCheck?.unreachable) return block('CHAIN_UNREACHABLE', signatureCheck.message || 'signer keys could not be read');
  if (signatureCheck?.valid !== true) return block('BAD_SIGNATURE', 'Signature does not verify for these exact bytes');
  return null;
}

function signerRule({ instruction, chain }) {
  if (instruction.signer !== chain.plumbing.owner) return block('WRONG_SIGNER', 'Signer is not the current on-chain owner');
  return null;
}

function mandateMatchRule({ instruction, agentToken, anchor, mandate }) {
  const body = instruction.body;
  if (body.agent !== agentToken) return block('MANDATE_MISMATCH', 'Behest names a different agent');
  if (anchor?.unreachable) return block('CHAIN_UNREACHABLE', anchor.message || 'anchored mandate could not be read');
  if (!anchor?.hash || anchor.hash !== body.mandate) return block('MANDATE_MISMATCH', 'Mandate hash is not the one anchored for this agent');
  if (!mandate || mandate.hash !== body.mandate || mandate.body.agent !== agentToken) return block('MANDATE_MISMATCH', 'Mandate is not on record for this agent');
  return null;
}

function mandateActiveRule({ mandate, revoked, lastCheckinAt, now }) {
  if (revoked) return block('MANDATE_REVOKED', 'Owner revoked this mandate');
  if (now > Date.parse(mandate.body.expiresAt)) return block('MANDATE_EXPIRED', 'Mandate is past its expiry');
  const since = lastCheckinAt ?? Date.parse(mandate.body.issuedAt);
  if (now - since > mandate.body.checkInIntervalSec * 1000) return block('OWNER_SILENT', 'Owner has not checked in within the interval');
  return null;
}

function scopeRule({ instruction, mandate, spentCents }) {
  const b = instruction.body;
  const m = mandate.body;
  if (!m.allowedActions.includes(b.action)) return block('OUT_OF_MANDATE', `Action "${b.action}" is not allowed`);
  if (!m.allowedCounterparties.includes(b.counterparty)) return block('OUT_OF_MANDATE', `Counterparty "${b.counterparty}" is not allowed`);
  if (b.amountCents > m.perActionCapCents) return block('OUT_OF_MANDATE', `${b.amountCents} cents is over the per-action cap of ${m.perActionCapCents}`);
  if (!Number.isSafeInteger(spentCents) || spentCents + b.amountCents > m.totalCapCents) return block('OUT_OF_MANDATE', 'Over the mandate total cap');
  return null;
}

function freshRule({ instruction, nonceUsed, now }) {
  const age = now - Date.parse(instruction.body.issuedAt);
  if (nonceUsed !== false) return block('REPLAY', 'Nonce already used');
  if (age > BEHEST_MAX_AGE_MS || age < -CLOCK_SKEW_MS) return block('REPLAY', 'Behest is not fresh');
  return null;
}

export const RULES = [plumbingRule, signedRule, signatureRule, signerRule, mandateMatchRule, mandateActiveRule, scopeRule, freshRule];

export function decide(facts) {
  for (const rule of RULES) {
    const result = rule(facts);
    if (result) return result;
  }
  return allow();
}
