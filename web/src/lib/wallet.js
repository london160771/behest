import { detectConcordiumProvider } from '@concordium/browser-wallet-api-helpers';
import { AccountTransactionType, CcdAmount, ContractAddress, Energy, ReceiveName } from '@concordium/web-sdk';
import { setMetadataParameters, setMetadataTypeSchema, toBase64 } from '../../../core/setMetadataSchema.js';

const DETECT_TIMEOUT_MS = 2000;

export async function provider() {
  try {
    return await detectConcordiumProvider(DETECT_TIMEOUT_MS);
  } catch {
    throw new Error('Concordium Browser Wallet not found. Install it and switch it to Testnet.');
  }
}

export async function connectAccount() {
  const wallet = await provider();
  const accounts = await wallet.requestAccounts();
  if (!accounts?.length) throw new Error('The wallet returned no account');
  const selected = await wallet.getMostRecentlySelectedAccount();
  return selected && accounts.includes(selected) ? selected : accounts[0];
}

export async function signText(account, text) {
  return (await provider()).signMessage(account, text);
}

export async function sendSetMetadata(account, payload) {
  const wallet = await provider();
  return wallet.sendTransaction(
    account,
    AccountTransactionType.Update,
    {
      amount: CcdAmount.zero(),
      address: ContractAddress.create(payload.contract_address.index, payload.contract_address.subindex),
      receiveName: ReceiveName.fromString(payload.receive_name),
      maxContractExecutionEnergy: Energy.create(payload.suggested_energy),
    },
    setMetadataParameters(payload.parameter_json),
    { type: 'parameter', value: toBase64(setMetadataTypeSchema()) },
  );
}
