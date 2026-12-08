import { useState } from 'react';
import { ErrorBox, Mono } from './ui.jsx';
import { useAction } from './useAction.js';
import { api } from '../lib/api.js';

export default function KeysPanel({ detail, onChange }) {
  const { agent, keys } = detail;
  const [label, setLabel] = useState('my agent');
  const create = useAction(onChange);
  const revoke = useAction(onChange);
  return (
    <section className="bh-panel bh-panel-pad mb-3">
      <h2 className="h5">Agent keys</h2>
      <p className="small text-secondary">Your agent’s code uses a key to pull its inbox and call the check API. Keys are stored hashed and shown once.</p>
      <form
        className="d-flex gap-2 mb-2"
        onSubmit={(e) => {
          e.preventDefault();
          create.run(() => api(`/api/agents/${agent.agentToken}/keys`, { method: 'POST', body: { label } }));
        }}
      >
        <input className="form-control form-control-sm" value={label} onChange={(e) => setLabel(e.target.value)} aria-label="Key label" required />
        <button className="btn btn-sm btn-secondary text-nowrap" disabled={create.busy}>Create key</button>
      </form>
      {create.result && (
        <div className="small mb-2">
          New key (copy now, it will not be shown again): <Mono className="d-block p-2 bg-body-tertiary">{create.result.key}</Mono>
        </div>
      )}
      {(create.error || revoke.error) && <ErrorBox error={create.error || revoke.error} />}
      <ul className="list-unstyled small mb-0">
        {keys.map((k) => (
          <li key={k.id} className="d-flex justify-content-between align-items-center py-1 border-top">
            <span>
              {k.label} · {k.revokedAt ? `revoked ${k.revokedAt}` : `created ${k.createdAt}`}
            </span>
            {!k.revokedAt && (
              <button className="btn btn-sm btn-quiet" disabled={revoke.busy} onClick={() => revoke.run(() => api(`/api/agents/${agent.agentToken}/keys/${k.id}`, { method: 'DELETE' }))}>
                Revoke
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
