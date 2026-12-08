import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../core/canonical.js';
import { BehestError } from '../core/errors.js';
import { createSignatureVerifier, isSignatureShape } from '../chain/signatures.js';
import { accountBook, makeTestAccount } from './helpers/accounts.js';
import { behestBody } from './helpers/fixtures.js';

const owner = await makeTestAccount();
const stranger = await makeTestAccount();
const verify = createSignatureVerifier(accountBook([owner, stranger]));
const body = behestBody('a'.repeat(64));
const message = canonicalJson(body);

describe('chain/signatures (web-sdk, PRD §20 crypto)', () => {
  it('verifies a signature made with @concordium/web-sdk signMessage', async () => {
    const signature = await owner.signBody(body);
    expect(isSignatureShape(signature)).toBe(true);
    expect(await verify({ account: owner.address, message, signature })).toEqual({ valid: true });
  });

  it('rejects tampered bytes', async () => {
    const signature = await owner.signBody(body);
    const tampered = canonicalJson({ ...body, amountCents: 20000 });
    expect(await verify({ account: owner.address, message: tampered, signature })).toEqual({ valid: false });
  });

  it('rejects a signature checked against another account', async () => {
    const signature = await stranger.signBody(body);
    expect(await verify({ account: owner.address, message, signature })).toEqual({ valid: false });
    expect(await verify({ account: stranger.address, message, signature })).toEqual({ valid: true });
  });

  it('rejects malformed signatures and unknown credentials', async () => {
    expect(await verify({ account: owner.address, message, signature: 'deadbeef' })).toEqual({ valid: false });
    expect(await verify({ account: owner.address, message, signature: { 0: { 0: 'zz' } } })).toEqual({ valid: false });
    expect(await verify({ account: owner.address, message, signature: { 5: { 0: 'ab'.repeat(64) } } })).toEqual({ valid: false });
  });

  it('treats an account that does not exist as a bad signature', async () => {
    const signature = await owner.signBody(body);
    expect(await verify({ account: 'not-on-chain', message, signature })).toEqual({ valid: false });
  });

  it('reports CHAIN_UNREACHABLE when keys cannot be read', async () => {
    const down = createSignatureVerifier(async () => {
      throw new BehestError('CHAIN_UNREACHABLE', 'node down');
    });
    const signature = await owner.signBody(body);
    expect(await down({ account: owner.address, message, signature })).toMatchObject({ valid: false, unreachable: true });
  });
});
