import { useState } from 'react';
import { canonicalJson } from '../../../core/canonical.js';
import { ErrorBox, Icon, Panel, StatusChip } from './ui.jsx';
import { useAction } from './useAction.js';
import { api } from '../lib/api.js';
import { behestBody } from '../lib/bodies.js';
import { connectAccount, signText } from '../lib/wallet.js';

const START = { agent: '', mandate: '', action: 'buy', counterparty: 'data-shop', amountCents: '500' };
const LABELS = { agent: 'Agent token', mandate: 'Mandate hash', action: 'Action', counterparty: 'Counterparty', amountCents: 'Amount (cents)' };

export default function SignTester() {
  const [form, setForm] = useState(START);
  const sign = useAction();
  const check = useAction();
  const signOrder = () =>
    sign.run(async () => {
      const signer = await connectAccount();
      const body = behestBody({ agent: form.agent.trim(), mandate: form.mandate.trim(), form, now: Date.now(), nonce: crypto.randomUUID() });
      return { body, signature: await signText(signer, canonicalJson(body)), signer };
    });
  const runCheck = () => check.run(() => api('/api/v1/check', { method: 'POST', body: { agentToken: sign.result.body.agent, instruction: sign.result.body, signature: sign.result.signature, signer: sign.result.signer } }));
  return (
    <Panel icon="key" title="Try it: sign an order with any wallet">
      <p className="bh-sub">Signs a behest with whatever account your wallet selects, then runs the public check. Signed by anyone but the agent’s on-chain owner, it is blocked with WRONG_SIGNER.</p>
      <div className="row g-3">
        {Object.keys(START).map((k) => (
          <label key={k} className="col-12 col-md-6 bh-field">
            {LABELS[k]}
            <input className="form-control form-control-sm" value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
          </label>
        ))}
      </div>
      <div className="d-flex gap-2 mt-3">
        <button className="btn btn-sm btn-secondary" disabled={sign.busy} onClick={signOrder}>
          <Icon name="key" size={14} /> Sign in wallet
        </button>
        <button className="btn btn-sm btn-primary" disabled={!sign.result || check.busy} onClick={runCheck}>
          <Icon name="shield" size={14} /> Run the check
        </button>
      </div>
      {sign.result && <div className="small mt-3">Signed by <span className="font-monospace text-break">{sign.result.signer}</span></div>}
      {sign.result && <pre className="bh-code mt-2">{JSON.stringify(sign.result, null, 2)}</pre>}
      {check.result && (
        <div className="bh-feed-line mt-3">
          <StatusChip status={check.result.code} /> <span className="small">{check.result.reason}</span>
        </div>
      )}
      {(sign.error || check.error) && <ErrorBox error={sign.error || check.error} />}
    </Panel>
  );
}
