import { verifyMessageSignature } from '@concordium/web-sdk';
import { BehestError } from '../core/errors.js';

const HEX = /^[0-9a-fA-F]+$/;

export function isSignatureShape(signature) {
  if (!signature || typeof signature !== 'object' || Array.isArray(signature)) return false;
  const creds = Object.entries(signature);
  if (creds.length === 0) return false;
  return creds.every(([ci, keys]) => /^\d+$/.test(ci) && keys && typeof keys === 'object' && Object.keys(keys).length > 0 && Object.entries(keys).every(([ki, sig]) => /^\d+$/.test(ki) && typeof sig === 'string' && HEX.test(sig)));
}

export function createSignatureVerifier(readAccountInfo) {
  return async function verify({ account, message, signature }) {
    if (typeof account !== 'string' || !isSignatureShape(signature)) return { valid: false };
    let info;
    try {
      info = await readAccountInfo(account);
    } catch (e) {
      if (e instanceof BehestError && e.code === 'CHAIN_UNREACHABLE' && !e.accountMissing) return { valid: false, unreachable: true, message: e.message };
      return { valid: false };
    }
    try {
      return { valid: await verifyMessageSignature(message, signature, info) };
    } catch {
      return { valid: false };
    }
  };
}
