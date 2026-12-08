import { BehestError } from '../../core/errors.js';
import { clientIp, errorResponse } from './http.js';
import { challenge, logout, verify } from './handlers/auth.js';
import { agentDetail, alibi, createKey, deleteKey, listReceipts, myAgents } from './handlers/agents.js';
import { createBehest, createCheckin, createMandate, createRevocation } from './handlers/signed.js';
import { check, health, inbox, receipt } from './handlers/public.js';
import { judgeRun } from './handlers/judge.js';

const ROUTES = [
  ['GET', '/api/health', health, null, false],
  ['POST', '/api/auth/challenge', challenge, 'auth'],
  ['POST', '/api/auth/verify', verify, 'auth'],
  ['POST', '/api/auth/logout', logout],
  ['GET', '/api/me/agents', myAgents],
  ['GET', '/api/agents/:token', agentDetail],
  ['POST', '/api/agents/:token/mandates', createMandate],
  ['POST', '/api/agents/:token/checkins', createCheckin],
  ['POST', '/api/agents/:token/revocations', createRevocation],
  ['POST', '/api/agents/:token/behests', createBehest],
  ['POST', '/api/agents/:token/keys', createKey],
  ['DELETE', '/api/agents/:token/keys/:id', deleteKey],
  ['GET', '/api/agents/:token/receipts', listReceipts],
  ['GET', '/api/agents/:token/alibi', alibi],
  ['GET', '/api/v1/inbox', inbox],
  ['POST', '/api/v1/check', check, 'check'],
  ['GET', '/api/v1/receipts/:id', receipt, 'verify'],
  ['POST', '/api/judge/run', judgeRun, 'judge'],
];

const compiled = ROUTES.map(([method, path, handler, bucket, needsStore = true]) => ({
  method,
  handler,
  bucket,
  needsStore,
  keys: [...path.matchAll(/:(\w+)/g)].map((m) => m[1]),
  regex: new RegExp(`^${path.replace(/:(\w+)/g, '([^/]+)')}$`),
}));

export function routePath(url) {
  const forwarded = url.searchParams.get('__path');
  return forwarded !== null ? `/api/${forwarded}` : url.pathname.replace(/\/$/, '');
}

export async function handle(request, deps) {
  const url = new URL(request.url);
  const path = routePath(url);
  try {
    const sameRoute = compiled.filter((r) => r.regex.test(path));
    if (sameRoute.length === 0) throw new BehestError('NOT_FOUND', `No route ${path}`);
    const route = sameRoute.find((r) => r.method === request.method);
    if (!route) throw new BehestError('BAD_REQUEST', `${request.method} is not allowed on ${path}`);
    if (route.needsStore && !deps.store) throw new Error('Store is not configured (MONGODB_URI)');
    if (route.bucket) deps.rateLimit(route.bucket, clientIp(request), deps.clock());
    const match = path.match(route.regex);
    const params = Object.fromEntries(route.keys.map((k, i) => [k, decodeURIComponent(match[i + 1])]));
    return await route.handler({ request, params, url, deps });
  } catch (err) {
    return errorResponse(err);
  }
}
