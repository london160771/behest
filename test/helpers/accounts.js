import { randomBytes } from 'node:crypto';
import * as ed from '@noble/ed25519';
import { AccountAddress, buildBasicAccountSigner, signMessage } from '@concordium/web-sdk';
import { canonicalJson } from '../../core/canonical.js';

export async function makeTestAccount() {
  const privateKey = ed.utils.randomPrivateKey();
  const publicKey = await ed.getPublicKeyAsync(privateKey);
  const address = AccountAddress.fromBuffer(randomBytes(32));
  const signer = buildBasicAccountSigner(Buffer.from(privateKey).toString('hex'));
  const info = {
    accountAddress: address,
    accountThreshold: 1,
    accountCredentials: { 0: { value: { contents: { credentialPublicKeys: { threshold: 1, keys: { 0: { schemeId: 'Ed25519', verifyKey: Buffer.from(publicKey).toString('hex') } } } } } } },
  };
  return {
    address: address.address,
    info,
    signText: (text) => signMessage(address, text, signer),
    signBody: (body) => signMessage(address, canonicalJson(body), signer),
  };
}

export function accountBook(accounts) {
  const byAddress = new Map(accounts.map((a) => [a.address, a.info]));
  return async (address) => {
    const info = byAddress.get(address);
    if (!info) {
      const err = new Error(`Account not found on chain: ${address}`);
      err.code = 'CHAIN_UNREACHABLE';
      err.accountMissing = true;
      throw err;
    }
    return info;
  };
}
