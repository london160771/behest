import { BehestError } from '../core/errors.js';
import { evaluatePlumbing } from '../core/plumbing.js';
import { MANDATE_METADATA_KEY } from '../config/app.js';
import { anchorValueHex, mandateHashFromValueHex } from '../core/anchorValue.js';

export function normalizeAgent(raw) {
  if (!raw) return null;
  return {
    agentToken: raw.token_address,
    tokenId: String(raw.token_id),
    owner: raw.owner_account,
    status: raw.status,
    agentUri: raw.agent_uri ?? null,
    metadataHash: raw.metadata_hash_hex ?? null,
    registeredAt: raw.registered_at ?? null,
  };
}

export function createRegistry({ mcp, network }) {
  const call = (name, args) => mcp.callTool(name, { ...args, network });

  async function agentByToken(agentToken) {
    return normalizeAgent(await call('agent_by_token_address', { token_address: agentToken }));
  }

  async function agentsByOwner(account) {
    const res = await call('agents_by_owner', { owner_account: account });
    if (!Array.isArray(res?.agents)) throw new BehestError('CHAIN_UNREACHABLE', 'agents_by_owner returned no agent list');
    return Promise.all(res.agents.map((a) => call('agent_of', { token_id: String(a.token_id) }).then(normalizeAgent)));
  }

  async function plumbing(agentToken) {
    const agent = await agentByToken(agentToken);
    if (!agent) return evaluatePlumbing({ agent: null });
    const active = await call('is_active', { token_id: agent.tokenId });
    if (!agent.agentUri) return { ...evaluatePlumbing({ agent, active }), agent };
    const [badge, card] = await Promise.all([call('check_badge', { id: agent.agentToken }), call('verify_agent_card', { token_id: agent.tokenId })]);
    return { ...evaluatePlumbing({ agent, active, badge, card }), agent };
  }

  async function anchoredMandateHash(tokenId) {
    const res = await call('get_metadata', { token_id: String(tokenId), key: MANDATE_METADATA_KEY });
    if (res === null) return null;
    return mandateHashFromValueHex(res.value_hex?.toLowerCase());
  }

  async function buildSetMandate(tokenId, hashHex, sender) {
    return call('build_set_metadata', { token_id: String(tokenId), key: MANDATE_METADATA_KEY, value_hex: anchorValueHex(hashHex), sender });
  }

  return { agentByToken, agentsByOwner, plumbing, anchoredMandateHash, buildSetMandate };
}
