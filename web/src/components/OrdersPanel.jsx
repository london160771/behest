import { useState } from 'react';
import { ErrorBox, Mono, StatusChip } from './ui.jsx';
import { useAction } from './useAction.js';
import { behestBody, formatCents } from '../lib/bodies.js';
import { signedPost } from '../lib/session.js';

const DEFAULT_ORDER = { action: 'buy', counterparty: 'data-shop', amountCents: '500' };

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
    <section className="bh-panel bh-panel-pad mb-3">
      <h2 className="h5">Orders (signed behests)</h2>
      <p className="small text-secondary">Each order is signed in your wallet and queued in the agent’s inbox. The agent must still pass the check before acting. Purchases are <span className="bh-tag-sim">SIMULATED ACTION</span>.</p>
      {usable ? (
        <form onSubmit={submit} className="row g-2 mb-3">
          {['action', 'counterparty', 'amountCents'].map((k) => (
            <label key={k} className="col-12 col-md-4 small">
              {k === 'amountCents' ? 'Amount (cents)' : k}
              <input className="form-control" value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} required />
            </label>
          ))}
          <div className="col-12">
            <button className="btn btn-primary btn-sm" disabled={action.busy}>{action.busy ? 'Sign in your wallet…' : 'Sign and send order'}</button>
          </div>
        </form>
      ) : (
        <p className="small">Sign a mandate first.</p>
      )}
      {action.error && <ErrorBox error={action.error} />}
      <ul className="list-unstyled small mb-0">
        {orders.map((o) => (
          <li key={o.nonce} className="py-1 border-top">
            <StatusChip status={o.status.toUpperCase()} kind="neutral" /> {o.body.action} {formatCents(o.body.amountCents)} → {o.body.counterparty} · <Mono className="text-secondary">{o.createdAt}</Mono>
          </li>
        ))}
      </ul>
    </section>
  );
}
