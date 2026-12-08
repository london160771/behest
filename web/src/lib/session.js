import { canonicalJson } from '../../../core/canonical.js';
import { api } from './api.js';
import { connectAccount, signText } from './wallet.js';

export async function signIn() {
  const account = await connectAccount();
  const challenge = await api('/api/auth/challenge', { method: 'POST', body: { account } });
  const signature = await signText(account, challenge.message);
  return api('/api/auth/verify', { method: 'POST', body: { account, nonce: challenge.nonce, signature } });
}

export function signOut() {
  return api('/api/auth/logout', { method: 'POST', body: {} });
}

export async function signedPost(path, account, body) {
  const signature = await signText(account, canonicalJson(body));
  return api(path, { method: 'POST', body: { body, signature } });
}
