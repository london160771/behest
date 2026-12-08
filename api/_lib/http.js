import { BehestError } from '../../core/errors.js';
import { MAX_BODY_BYTES } from '../../config/app.js';

export function json(status, body, headers = {}) {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } });
}

export function errorResponse(err) {
  if (err instanceof BehestError) return json(err.status, { error: err.toJSON() });
  console.error(err);
  return json(500, { error: { code: 'INTERNAL', message: 'Internal error', retryable: true, nextAction: 'Retry later' } });
}

export async function readJson(request) {
  if (!(request.headers.get('content-type') || '').includes('application/json')) throw new BehestError('BAD_REQUEST', 'Content-Type must be application/json');
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) throw new BehestError('BAD_REQUEST', 'Body too large');
  try {
    const body = JSON.parse(text);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('not an object');
    return body;
  } catch (e) {
    throw new BehestError('BAD_REQUEST', `Invalid JSON body: ${e.message}`);
  }
}

export function cookie(request, name) {
  const header = request.headers.get('cookie') || '';
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return decodeURIComponent(v.join('='));
  }
  return null;
}

export function clientIp(request) {
  return (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'local';
}

export function bearer(request) {
  const header = request.headers.get('authorization') || '';
  return header.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : null;
}
