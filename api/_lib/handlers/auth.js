import { canonicalJson } from '../../../core/canonical.js';
import { BehestError } from '../../../core/errors.js';
import { CHALLENGE_TTL_MS, SESSION_COOKIE, SESSION_TTL_MS, SIGNIN_DOMAIN } from '../../../config/app.js';
import { requireSession } from '../auth.js';
import { json, readJson } from '../http.js';
import { hashSecret, newPublicId, newSecret } from '../secrets.js';

const ACCOUNT = /^[1-9A-HJ-NP-Za-km-z]{50}$/;

function cookieHeader(value, maxAgeSec) {
  return `${SESSION_COOKIE}=${value}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${maxAgeSec}`;
}

export async function challenge({ request, deps }) {
  const { account } = await readJson(request);
  if (typeof account !== 'string' || !ACCOUNT.test(account)) throw new BehestError('BAD_REQUEST', 'account must be a Base58 Concordium account address');
  const now = deps.clock();
  const body = { type: 'signin', account, nonce: newPublicId(), domain: SIGNIN_DOMAIN, expiresAt: new Date(now + CHALLENGE_TTL_MS).toISOString() };
  await deps.store.insertChallenge({ nonce: body.nonce, account, body, expiresAt: body.expiresAt });
  return json(200, { nonce: body.nonce, message: canonicalJson(body), expiresAt: body.expiresAt });
}

export async function verify({ request, deps }) {
  const { account, nonce, signature } = await readJson(request);
  const nowIso = new Date(deps.clock()).toISOString();
  const found = await deps.store.consumeChallenge(String(nonce), String(account), nowIso);
  if (!found) throw new BehestError('UNAUTHENTICATED', 'Challenge is unknown, expired or already used');
  const res = await deps.verifySignature({ account, message: canonicalJson(found.body), signature });
  if (res.unreachable) throw new BehestError('CHAIN_UNREACHABLE', res.message);
  if (!res.valid) throw new BehestError('BAD_SIGNATURE', 'Sign-in signature does not verify against this account’s on-chain keys');
  const token = newSecret();
  const expiresAt = new Date(deps.clock() + SESSION_TTL_MS).toISOString();
  await deps.store.insertSession({ tokenHash: hashSecret(token), account, expiresAt, createdAt: nowIso });
  return json(200, { account, expiresAt }, { 'set-cookie': cookieHeader(token, SESSION_TTL_MS / 1000) });
}

export async function logout({ request, deps }) {
  const session = await requireSession(request, deps);
  await deps.store.deleteSession(session.tokenHash);
  return json(200, { ok: true }, { 'set-cookie': cookieHeader('', 0) });
}
