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
