const iso = (ms) => new Date(ms).toISOString();
const SECONDS_PER_HOUR = 3600;
const MS_PER_HOUR = SECONDS_PER_HOUR * 1000;
const SECONDS_PER_MINUTE = 60;
const CENTS_PER_DOLLAR = 100;

const list = (text) =>
  String(text)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

export function mandateBody({ agent, owner, form, now, nonce }) {
  return {
    type: 'mandate',
    agent,
    owner,
    allowedActions: list(form.actions),
    allowedCounterparties: list(form.counterparties),
    perActionCapCents: Number(form.perActionCapCents),
    totalCapCents: Number(form.totalCapCents),
    expiresAt: iso(now + Number(form.expiresInHours) * MS_PER_HOUR),
    checkInIntervalSec: Number(form.checkInMinutes) * SECONDS_PER_MINUTE,
    issuedAt: iso(now),
    nonce,
  };
}

export function behestBody({ agent, mandate, form, now, nonce }) {
  return { type: 'behest', agent, mandate, action: form.action.trim(), counterparty: form.counterparty.trim(), amountCents: Number(form.amountCents), nonce, issuedAt: iso(now) };
}

export function signalBody(type, { agent, mandate, now, nonce }) {
  return { type, agent, mandate, nonce, issuedAt: iso(now) };
}

export function formatCents(cents) {
  return `$${Math.floor(cents / CENTS_PER_DOLLAR)}.${String(cents % CENTS_PER_DOLLAR).padStart(2, '0')}`;
}
