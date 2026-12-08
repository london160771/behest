import { AccountAddress } from '@concordium/web-sdk';
import { ConcordiumGRPCNodeClient, credentials } from '@concordium/web-sdk/nodejs';
import { BehestError } from '../core/errors.js';
import { GRPC_TIMEOUT_MS } from '../config/app.js';

export function createNodeClient({ grpcHost, grpcPort }) {
  return new ConcordiumGRPCNodeClient(grpcHost, grpcPort, credentials.createSsl(), { timeout: GRPC_TIMEOUT_MS });
}

export function keysSummary(info) {
  return {
    account: info.accountAddress.address,
    threshold: info.accountThreshold,
    credentials: Object.fromEntries(Object.entries(info.accountCredentials).map(([i, c]) => [i, c.value.contents.credentialPublicKeys])),
  };
}

function missingAccount(message) {
  const err = new BehestError('CHAIN_UNREACHABLE', message);
  err.accountMissing = true;
  return err;
}

export function createAccountReader(client) {
  return async function accountInfo(account) {
    let address;
    try {
      address = AccountAddress.fromBase58(account);
    } catch (e) {
      throw missingAccount(`Not a Concordium account address: ${e.message}`);
    }
    try {
      return await client.getAccountInfo(address);
    } catch (e) {
      if (e.code === 'NOT_FOUND') throw missingAccount(`Account not found on chain: ${account}`);
      throw new BehestError('CHAIN_UNREACHABLE', `Concordium node getAccountInfo failed: ${e.message}`);
    }
  };
}

export async function readAccountKeys(cfg, account) {
  const info = await createAccountReader(createNodeClient(cfg))(account);
  return keysSummary(info);
}
