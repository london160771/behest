import { describe, expect, it } from 'vitest';
import { anchorValueHex } from '../core/anchorValue.js';
import { createRegistry, normalizeAgent } from '../chain/registry.js';
import { fakeMcp } from './helpers/fakeFetch.js';

const raw = { token_address: 'TOK', token_id: '7', owner_account: 'OWN', status: 'Active', metadata_hash_hex: 'ab' };

describe('chain/registry', () => {
  it('normalizes an agent record', () => {
    expect(normalizeAgent(raw)).toMatchObject({ agentToken: 'TOK', tokenId: '7', owner: 'OWN', status: 'Active', agentUri: null });
    expect(normalizeAgent(null)).toBeNull();
  });

  it('passes the network on every call', async () => {
    const mcp = fakeMcp({ agent_by_token_address: raw });
    await createRegistry({ mcp, network: 'testnet' }).agentByToken('TOK');
    expect(mcp.calls[0].args).toEqual({ token_address: 'TOK', network: 'testnet' });
  });

  it('runs plumbing without card checks when no card is set', async () => {
    const mcp = fakeMcp({ agent_by_token_address: raw, is_active: { active: true } });
    const res = await createRegistry({ mcp, network: 'testnet' }).plumbing('TOK');
    expect(res).toMatchObject({ ok: true, owner: 'OWN' });
    expect(mcp.calls.map((c) => c.name)).toEqual(['agent_by_token_address', 'is_active']);
  });

  it('runs badge and card checks when a card is set', async () => {
    const mcp = fakeMcp({ agent_by_token_address: { ...raw, agent_uri: 'https://c' }, is_active: { active: true }, check_badge: { badge_valid: true }, verify_agent_card: { match: false } });
    const res = await createRegistry({ mcp, network: 'testnet' }).plumbing('TOK');
    expect(res.ok).toBe(false);
  });

  it('reads the anchored mandate hash stored as hex text, or null', async () => {
    const reg = (v) => createRegistry({ mcp: fakeMcp({ get_metadata: v }), network: 'testnet' });
    const hash = 'ab'.repeat(32);
    expect(await reg({ value_hex: anchorValueHex(hash).toUpperCase() }).anchoredMandateHash('7')).toBe(hash);
    expect(await reg({ value_hex: hash }).anchoredMandateHash('7')).toBeNull();
    expect(await reg(null).anchoredMandateHash('7')).toBeNull();
  });

  it('builds setMetadata with the mandate hash as text bytes', async () => {
    const seen = [];
    const mcp = { callTool: async (name, args) => (seen.push(args), {}) };
    await createRegistry({ mcp, network: 'testnet' }).buildSetMandate('7', 'cd'.repeat(32), 'OWN');
    expect(seen[0]).toMatchObject({ key: 'behest:mandate', value_hex: '6364'.repeat(32), sender: 'OWN' });
  });

  it('lists agents by owner with full records', async () => {
    const mcp = fakeMcp({ agents_by_owner: { agents: [{ token_id: 7 }] }, agent_of: raw });
    expect(await createRegistry({ mcp, network: 'testnet' }).agentsByOwner('OWN')).toEqual([normalizeAgent(raw)]);
  });

  it('fails closed when agents_by_owner has no list', async () => {
    const mcp = fakeMcp({ agents_by_owner: { error: 'indexer down' } });
    await expect(createRegistry({ mcp, network: 'testnet' }).agentsByOwner('OWN')).rejects.toMatchObject({ code: 'CHAIN_UNREACHABLE' });
  });
});
