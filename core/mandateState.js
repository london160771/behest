export const MANDATE_STATES = ['DRAFT', 'SIGNED', 'ANCHORED', 'ACTIVE', 'SILENT', 'REVOKED', 'EXPIRED'];

const TRANSITIONS = {
  DRAFT: ['SIGNED'],
  SIGNED: ['ANCHORED', 'REVOKED'],
  ANCHORED: ['ACTIVE', 'REVOKED', 'EXPIRED'],
  ACTIVE: ['SILENT', 'REVOKED', 'EXPIRED'],
  SILENT: ['ACTIVE', 'REVOKED', 'EXPIRED'],
  REVOKED: [],
  EXPIRED: [],
};

export function canTransition(from, to) {
  return (TRANSITIONS[from] || []).includes(to);
}

export function transition(from, to) {
  if (!canTransition(from, to)) throw new Error(`Illegal mandate transition ${from} → ${to}`);
  return to;
}

export function liveStatus(mandate, { revoked, lastCheckinAt, now }) {
  if (revoked) return 'REVOKED';
  if (now > Date.parse(mandate.body.expiresAt)) return 'EXPIRED';
  if (mandate.status === 'SIGNED') return 'SIGNED';
  const since = lastCheckinAt ?? Date.parse(mandate.body.issuedAt);
  return now - since > mandate.body.checkInIntervalSec * 1000 ? 'SILENT' : 'ACTIVE';
}
