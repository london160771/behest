import { useState } from 'react';
import { ErrorBox, Mono, StatusChip } from './ui.jsx';
import { useAction } from './useAction.js';
import { mandateBody, signalBody, formatCents } from '../lib/bodies.js';
import { signedPost } from '../lib/session.js';
import { sendSetMetadata } from '../lib/wallet.js';

const DEFAULT_FORM = { actions: 'buy', counterparties: 'data-shop', perActionCapCents: '500', totalCapCents: '2000', expiresInHours: '72', checkInMinutes: '1440' };
const FIELDS = [
  ['actions', 'Allowed actions (comma separated)'],
  ['counterparties', 'Allowed counterparties (comma separated)'],
  ['perActionCapCents', 'Per-action cap (cents)'],
  ['totalCapCents', 'Total cap (cents)'],
  ['expiresInHours', 'Expires in (hours)'],
  ['checkInMinutes', 'Check in at least every (minutes)'],
];

function NewMandate({ agent, onDone }) {
  const [form, setForm] = useState(DEFAULT_FORM);
  const action = useAction(onDone);
  const submit = (e) => {
    e.preventDefault();
    action.run(() => signedPost(`/api/agents/${agent.agentToken}/mandates`, agent.owner, mandateBody({ agent: agent.agentToken, owner: agent.owner, form, now: Date.now(), nonce: crypto.randomUUID() })));
  };
  return (
    <form onSubmit={submit} className="row g-2">
      {FIELDS.map(([k, label]) => (
        <label key={k} className="col-12 col-md-6 small">
          {label}
          <input className="form-control" value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} required />
        </label>
      ))}
      <div className="col-12">
        <button className="btn btn-primary" disabled={action.busy}>{action.busy ? 'Sign in your wallet…' : 'Sign mandate'}</button>
      </div>
      {action.error && <div className="col-12"><ErrorBox error={action.error} /></div>}
    </form>
  );
}

function Anchor({ agent, mandate, anchorPayload, onDone }) {
  const action = useAction(onDone);
  return (
    <div className="mt-3">
      <p className="small mb-2">Write the mandate hash to agent #{agent.tokenId}’s on-chain metadata (key <code>behest:mandate</code>). Your wallet signs and sends a testnet transaction.</p>
      <button className="btn btn-primary btn-sm" disabled={action.busy || !anchorPayload} onClick={() => action.run(() => sendSetMetadata(agent.owner, anchorPayload))}>
        {action.busy ? 'Confirm in your wallet…' : 'Anchor on Concordium'}
      </button>
      {!anchorPayload && <span className="small text-secondary ms-2">Could not build the transaction right now; reload to retry.</span>}
      {action.result && <div className="small mt-2">Sent. Tx <Mono>{action.result}</Mono>. It shows as anchored once finalized (reload).</div>}
      {action.error && <div className="mt-2"><ErrorBox error={action.error} /></div>}
      <div className="small text-secondary mt-1">Mandate hash <Mono>{mandate.hash}</Mono></div>
    </div>
  );
}

export default function MandatePanel({ detail, onChange }) {
  const { agent, mandate, anchored, anchorPayload } = detail;
  const signal = useAction(onChange);
  const send = (type) => signal.run(() => signedPost(`/api/agents/${agent.agentToken}/${type}s`, agent.owner, signalBody(type, { agent: agent.agentToken, mandate: mandate.hash, now: Date.now(), nonce: crypto.randomUUID() })));
  const ended = !mandate || mandate.status === 'REVOKED' || mandate.status === 'EXPIRED';
  return (
    <section className="bh-panel bh-panel-pad mb-3">
      <h2 className="h5">Mandate</h2>
      {mandate && (
        <div className="mb-3">
          <StatusChip status={mandate.status} kind={mandate.status === 'ACTIVE' ? 'allow' : mandate.status === 'SILENT' ? 'warn' : 'neutral'} />{' '}
          <StatusChip status={anchored ? 'ANCHORED ON CHAIN' : 'NOT ANCHORED'} kind={anchored ? 'allow' : 'warn'} />
          <ul className="small mt-2 mb-0">
            <li>Actions: {mandate.body.allowedActions.join(', ')} · Counterparties: {mandate.body.allowedCounterparties.join(', ')}</li>
            <li>Caps: {formatCents(mandate.body.perActionCapCents)} per action, {formatCents(mandate.body.totalCapCents)} total · spent {formatCents(mandate.spentCents)}</li>
            <li>Expires {mandate.body.expiresAt} · check in every {mandate.body.checkInIntervalSec / 60} min · last check-in {mandate.lastCheckinAt || 'none'}</li>
          </ul>
          {!anchored && !ended && <Anchor agent={agent} mandate={mandate} anchorPayload={anchorPayload} onDone={onChange} />}
          {!ended && (
            <div className="d-flex gap-2 mt-3">
              <button className="btn btn-sm btn-secondary" disabled={signal.busy} onClick={() => send('checkin')}>Check in</button>
              <button className="btn btn-sm btn-danger" disabled={signal.busy} onClick={() => send('revocation')}>Revoke mandate</button>
            </div>
          )}
          {signal.error && <div className="mt-2"><ErrorBox error={signal.error} /></div>}
        </div>
      )}
      {ended && <NewMandate agent={agent} onDone={onChange} />}
    </section>
  );
}
