import { useState } from 'react';
import { ErrorBox, Icon, Mono, Panel, SimTag, Tag } from './ui.jsx';
import { useAction } from './useAction.js';
import { behestBody, formatCents } from '../lib/bodies.js';
import { signedPost } from '../lib/session.js';

const DEFAULT_ORDER = { action: 'buy', counterparty: 'data-shop', amountCents: '500' };
const LABELS = { action: 'Action', counterparty: 'Counterparty', amountCents: 'Amount (cents)' };

export default function OrdersPanel({ detail, onChange }) {
  const { agent, mandate, orders } = detail;
  const [form, setForm] = useState(DEFAULT_ORDER);
  const action = useAction(onChange);
  const usable = mandate && mandate.status !== 'REVOKED' && mandate.status !== 'EXPIRED';
  const submit = (e) => {
    e.preventDefault();
    action.run(() => signedPost(`/api/agents/${agent.agentToken}/behests`, agent.owner, behestBody({ agent: agent.agentToken, mandate: mandate.hash, form, now: Date.now(), nonce: crypto.randomUUID() })));
  };
  return (
    <Panel icon="send" title="Orders" count={orders.length} end={<SimTag>SIMULATED ACTION</SimTag>}>
      <p className="bh-sub">Each order is signed in your wallet and queued in the agent’s inbox. The agent must still pass the check before acting.</p>
      {usable ? (
        <form onSubmit={submit} className="row g-3 mb-3">
          {Object.keys(LABELS).map((k) => (
            <label key={k} className="col-12 col-md-4 bh-field">
              {LABELS[k]}
              <input className="form-control" value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} required />
            </label>
          ))}
          <div className="col-12">
            <button className="btn btn-primary btn-sm" disabled={action.busy}>
              <Icon name="send" size={14} /> {action.busy ? 'Sign in your wallet…' : 'Sign and send order'}
            </button>
          </div>
        </form>
      ) : (
        <div className="bh-note mb-3">Sign a mandate first.</div>
      )}
      {action.error && <ErrorBox error={action.error} />}
      <ul className="bh-list">
        {orders.map((o) => (
          <li key={o.nonce} className="align-items-center">
            <Tag mono>{o.status.toUpperCase()}</Tag>
            <span className="flex-grow-1 small">
              {o.body.action} <strong>{formatCents(o.body.amountCents)}</strong> → {o.body.counterparty}
            </span>
            <Mono className="small text-secondary d-none d-md-inline">{o.createdAt}</Mono>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
