import { describe, expect, it } from 'vitest';
import { createMcpClient } from '../../chain/mcp.js';
import { createRegistry } from '../../chain/registry.js';
import { appConfig } from '../../config/app.js';
import demo from '../../config/demo-workspace.json' with { type: 'json' };

const cfg = appConfig();
const registry = createRegistry({ mcp: createMcpClient({ url: cfg.mcpUrl }), network: cfg.network });

describe('live: Concordium testnet registry', () => {
  it('reads the demo agent with its on-chain owner', async () => {
    const res = await registry.plumbing(demo.agentToken);
    expect(res).toMatchObject({ ok: true, owner: demo.owner });
  });

  it('lists the demo agent under its owner', async () => {
    const agents = await registry.agentsByOwner(demo.owner);
    expect(agents.map((a) => a.agentToken)).toContain(demo.agentToken);
  });
});
