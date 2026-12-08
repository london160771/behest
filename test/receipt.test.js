import { describe, expect, it } from 'vitest';
import { buildReceipt, publicReceipt, verifyReceiptHash } from '../core/receipt.js';

const facts = { instruction: { body: { mandate: 'a'.repeat(64) }, signature: { 0: { 0: 'ab' } }, signer: 'OWNER' }, chain: { plumbing: { owner: 'OWNER', checks: { active: true } } } };
const receipt = buildReceipt({ id: 'r1', agentToken: 'T', facts, decision: { decision: 'ALLOW', code: 'ALLOW', reason: 'ok' }, at: '2026-12-08T10:00:00.000Z' });

describe('core/receipt (INV-10, FR-VER-001)', () => {
  it('hashes the receipt so any edit is detectable', () => {
    expect(verifyReceiptHash(receipt)).toBe(true);
    expect(verifyReceiptHash({ ...receipt, code: 'BLOCK' })).toBe(false);
  });

  it('never shows owner identity publicly', () => {
    const pub = publicReceipt(receipt);
    expect(pub.owner).toBeUndefined();
    expect(pub.signer).toBeUndefined();
    expect(pub).toMatchObject({ id: 'r1', decision: 'ALLOW', mandateHash: 'a'.repeat(64), receiptHash: receipt.receiptHash });
  });
});
