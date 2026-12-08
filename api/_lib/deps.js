import { createAccountReader, createNodeClient } from '../../chain/accounts.js';
import { createMcpClient } from '../../chain/mcp.js';
import { createRegistry } from '../../chain/registry.js';
import { createSignatureVerifier } from '../../chain/signatures.js';
import { connectMongoStore } from '../../store/mongo.js';
import { createMemoryStore } from '../../store/memory.js';
import { appConfig } from '../../config/app.js';
import { chainAnchor } from './anchors.js';
import { createRateLimiter } from './rateLimit.js';
import { newPublicId } from './secrets.js';

async function chooseStore(env) {
  if (env.MONGODB_URI) return connectMongoStore(env.MONGODB_URI, env.MONGODB_DB || 'behest');
  return env.VERCEL ? null : createMemoryStore();
}

async function probe(fn) {
  try {
    return { reachable: true, ...(await fn()) };
  } catch (e) {
    return { reachable: false, error: e.message };
  }
}

let cached;

export function productionDeps(env = process.env) {
  if (!cached) {
    cached = (async () => {
      const cfg = appConfig(env);
      const mcp = createMcpClient({ url: cfg.mcpUrl });
      const registry = createRegistry({ mcp, network: cfg.network });
      const node = createNodeClient(cfg);
      return {
        network: cfg.network,
        registry,
        store: await chooseStore(env),
        verifySignature: createSignatureVerifier(createAccountReader(node)),
        readAnchoredHash: chainAnchor(registry),
        rateLimit: createRateLimiter(),
        clock: Date.now,
        newId: newPublicId,
        probeMcp: () => probe(async () => ({ latestBlock: (await mcp.callTool('network_status', { network: cfg.network })).latest_block_height })),
        probeNode: () => probe(async () => ({ lastFinalizedBlock: (await node.getConsensusStatus()).lastFinalizedBlockHeight.toString() })),
      };
    })();
    cached.catch(() => {
      cached = undefined;
    });
  }
  return cached;
}
