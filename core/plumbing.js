export function evaluatePlumbing({ agent, active, badge, card }) {
  const checks = {
    exists: Boolean(agent),
    active: active?.active === true && agent?.status === 'Active',
    hasCard: Boolean(agent?.agentUri),
    badge: null,
    card: null,
  };
  if (checks.hasCard) {
    checks.badge = badge?.badge_valid === true;
    checks.card = card?.match === true;
  }
  const failed = !checks.exists ? 'agent not found in registry' : !checks.active ? 'agent is not Active' : checks.hasCard && !checks.badge ? 'badge check failed' : checks.hasCard && !checks.card ? 'agent card hash does not match chain' : null;
  return { ok: failed === null, reason: failed, checks, owner: agent?.owner ?? null };
}
