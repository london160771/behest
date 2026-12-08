import { MAX_LIST_ITEMS, MAX_TEXT_LENGTH } from '../config/app.js';

const HASH = /^[0-9a-f]{64}$/;
const ID = /^[A-Za-z0-9:._@-]{1,128}$/;

const isText = (v) => typeof v === 'string' && v.length > 0 && v.length <= MAX_TEXT_LENGTH;
const isId = (v) => typeof v === 'string' && ID.test(v);
const isCents = (v) => Number.isSafeInteger(v) && v >= 0;
const isPositiveInt = (v) => Number.isSafeInteger(v) && v > 0;
const isIso = (v) => typeof v === 'string' && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString() === v;
const isIdList = (v) => Array.isArray(v) && v.length > 0 && v.length <= MAX_LIST_ITEMS && v.every(isId) && new Set(v).size === v.length;

const SHAPES = {
  mandate: {
    agent: isId,
    owner: isId,
    allowedActions: isIdList,
    allowedCounterparties: isIdList,
    perActionCapCents: isCents,
    totalCapCents: isCents,
    expiresAt: isIso,
    checkInIntervalSec: isPositiveInt,
    issuedAt: isIso,
    nonce: isId,
  },
  behest: {
    agent: isId,
    mandate: (v) => HASH.test(v),
    action: isId,
    counterparty: isId,
    amountCents: isCents,
    nonce: isId,
    issuedAt: isIso,
  },
  checkin: { agent: isId, mandate: (v) => HASH.test(v), nonce: isId, issuedAt: isIso },
  revocation: { agent: isId, mandate: (v) => HASH.test(v), nonce: isId, issuedAt: isIso },
  signin: { account: isId, nonce: isId, domain: isText, expiresAt: isIso },
};

export function validate(type, body) {
  const shape = SHAPES[type];
  if (!shape) return { ok: false, errors: [`unknown type ${type}`] };
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { ok: false, errors: ['body must be an object'] };
  const errors = [];
  if (body.type !== type) errors.push(`type must be "${type}"`);
  const allowed = new Set(['type', ...Object.keys(shape)]);
  for (const key of Object.keys(body)) if (!allowed.has(key)) errors.push(`unknown field ${key}`);
  for (const [key, check] of Object.entries(shape)) if (!check(body[key])) errors.push(`invalid ${key}`);
  if (type === 'mandate' && errors.length === 0 && body.perActionCapCents > body.totalCapCents) errors.push('perActionCapCents exceeds totalCapCents');
  return { ok: errors.length === 0, errors };
}

export function isBehestShape(body) {
  return validate('behest', body).ok;
}
