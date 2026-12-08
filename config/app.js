export const NETWORK = 'testnet';
export const MCP_URL_DEFAULT = 'https://agent-registry-mcp.concordium.com/mcp';
export const MCP_TIMEOUT_MS = 20000;
export const GRPC_HOST_DEFAULT = 'grpc.testnet.concordium.com';
export const GRPC_PORT_DEFAULT = 20000;
export const GRPC_TIMEOUT_MS = 15000;
export const MANDATE_METADATA_KEY = 'behest:mandate';

export function appConfig(env = process.env) {
  return {
    network: env.CONCORDIUM_NETWORK || NETWORK,
    mcpUrl: env.CONCORDIUM_MCP_URL || MCP_URL_DEFAULT,
    grpcHost: env.CONCORDIUM_GRPC_HOST || GRPC_HOST_DEFAULT,
    grpcPort: Number(env.CONCORDIUM_GRPC_PORT || GRPC_PORT_DEFAULT),
  };
}
export const BEHEST_MAX_AGE_MS = 10 * 60 * 1000;
export const CLOCK_SKEW_MS = 60 * 1000;
export const MAX_LIST_ITEMS = 50;
export const MAX_TEXT_LENGTH = 200;
export const CHALLENGE_TTL_MS = 5 * 60 * 1000;
export const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
export const SESSION_COOKIE = 'behest_session';
export const AGENT_KEY_PREFIX = 'bhk_';
export const SECRET_BYTES = 32;
export const RATE_LIMIT_WINDOW_MS = 60 * 1000;
export const RATE_LIMITS = { auth: 20, check: 60, verify: 120, judge: 10 };
export const MAX_BODY_BYTES = 32 * 1024;
export const SIGNIN_DOMAIN = 'behest';
