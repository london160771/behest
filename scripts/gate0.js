import { mkdirSync, writeFileSync } from 'node:fs';
import { createMcpClient } from '../chain/mcp.js';
import { readAccountKeys } from '../chain/accounts.js';
import { appConfig } from '../config/app.js';
import demo from '../config/demo-workspace.json' with { type: 'json' };

const cfg = appConfig();
const mcp = createMcpClient({ url: cfg.mcpUrl });
const net = { network: cfg.network };
const probeHash = '00'.repeat(32);

async function attempt(name, fn) {
  try {
    return { name, ok: true, raw: await fn() };
  } catch (e) {
    return { name, ok: false, error: { code: e.code, message: e.message } };
  }
}

const steps = [
  await attempt('tools/list', async () => (await mcp.listTools()).map((t) => t.name)),
  await attempt('network_status', () => mcp.callTool('network_status', net)),
  await attempt('contract_info', () => mcp.callTool('contract_info', net)),
  await attempt('agent_of', () => mcp.callTool('agent_of', { token_id: demo.tokenId, ...net })),
  await attempt('agent_by_token_address', () => mcp.callTool('agent_by_token_address', { token_address: demo.agentToken, ...net })),
  await attempt('is_active', () => mcp.callTool('is_active', { token_id: demo.tokenId, ...net })),
  await attempt('check_badge', () => mcp.callTool('check_badge', { id: demo.agentToken, ...net })),
  await attempt('verify_agent_card', () => mcp.callTool('verify_agent_card', { token_id: demo.tokenId, ...net })),
  await attempt('get_metadata behest:mandate', () => mcp.callTool('get_metadata', { token_id: demo.tokenId, key: 'behest:mandate', ...net })),
  await attempt('agents_by_owner', () => mcp.callTool('agents_by_owner', { owner_account: demo.owner, ...net })),
  await attempt('build_set_metadata (unsigned payload only, not sent)', () =>
    mcp.callTool('build_set_metadata', { token_id: demo.tokenId, key: 'behest:mandate', value_hex: probeHash, sender: demo.owner, ...net }),
  ),
  await attempt('grpc getAccountInfo (account keys)', () => readAccountKeys(cfg, demo.owner)),
];

const byName = Object.fromEntries(steps.map((s) => [s.name, s]));
const agent = byName.agent_of.raw;
const owned = byName.agents_by_owner.raw?.agents ?? [];
const premises = {
  p1_mcp_reachable: byName['tools/list'].ok,
  p1_grpc_reachable: byName['grpc getAccountInfo (account keys)'].ok,
  p2_agent_read_live: agent?.owner_account === demo.owner && agent?.status === 'Active',
  p4_set_metadata_builder: byName['build_set_metadata (unsigned payload only, not sent)'].ok,
  p5_agents_by_owner: owned.some((a) => String(a.token_id) === demo.tokenId),
};
const pass = premises.p1_mcp_reachable && premises.p2_agent_read_live && premises.p5_agents_by_owner;
const evidence = { script: 'scripts/gate0.js', at: new Date().toISOString(), network: cfg.network, mcpUrl: cfg.mcpUrl, agent: demo.agentToken, premises, result: pass ? 'PASS' : 'FAIL', steps };

mkdirSync('evidence', { recursive: true });
writeFileSync('evidence/gate0.json', JSON.stringify(evidence, null, 2) + '\n');
for (const s of steps) console.log(`${s.ok ? 'ok  ' : 'FAIL'}  ${s.name}${s.ok ? '' : `  ${s.error.message}`}`);
console.log(JSON.stringify(premises, null, 2));
console.log(`Gate 0: ${evidence.result} → evidence/gate0.json`);
process.exit(pass ? 0 : 1);
