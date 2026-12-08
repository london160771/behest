import { useState } from 'react';
import { ErrorBox, Icon, Panel, Tag } from './ui.jsx';
import { useAction } from './useAction.js';
import { api } from '../lib/api.js';

export default function KeysPanel({ detail, onChange }) {
  const { agent, keys } = detail;
  const [label, setLabel] = useState('my agent');
  const create = useAction(onChange);
  const revoke = useAction(onChange);
  return (
    <Panel icon="key" title="Agent keys" count={keys.filter((k) => !k.revokedAt).length}>
      <p className="bh-sub">Your agent’s code uses a key to pull its inbox and call the check API. Keys are stored hashed and shown once.</p>
      <form
        className="d-flex gap-2 mb-3"
        onSubmit={(e) => {
          e.preventDefault();
          create.run(() => api(`/api/agents/${agent.agentToken}/keys`, { method: 'POST', body: { label } }));
        }}
      >
        <input className="form-control form-control-sm" value={label} onChange={(e) => setLabel(e.target.value)} aria-label="Key label" required />
        <button className="btn btn-sm btn-secondary text-nowrap" disabled={create.busy}>
          <Icon name="plus" size={14} /> Create key
        </button>
      </form>
      {create.result && (
        <div className="mb-3">
          <div className="small fw-medium mb-1">New key. Copy it now; it will not be shown again.</div>
          <div className="bh-secret">{create.result.key}</div>
        </div>
      )}
      {(create.error || revoke.error) && <ErrorBox error={create.error || revoke.error} />}
      <ul className="bh-list">
        {keys.map((k) => (
          <li key={k.id} className="align-items-center">
            <div className="flex-grow-1 min-w-0">
              <div className="small fw-medium">{k.label}</div>
              <div className="small text-secondary font-monospace text-break">{k.revokedAt ? `revoked ${k.revokedAt}` : `created ${k.createdAt}`}</div>
            </div>
            {k.revokedAt ? (
              <Tag kind="blocked" mono>REVOKED</Tag>
            ) : (
              <button className="btn btn-sm btn-quiet" disabled={revoke.busy} onClick={() => revoke.run(() => api(`/api/agents/${agent.agentToken}/keys/${k.id}`, { method: 'DELETE' }))}>
                Revoke
              </button>
            )}
          </li>
        ))}
      </ul>
    </Panel>
  );
}
