import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ErrorBox, Mono, StatusChip } from './ui.jsx';
import { useAction } from './useAction.js';
import { api } from '../lib/api.js';
import { useLoad } from '../lib/useLoad.js';

function Alibi({ agentToken }) {
  const [q, setQ] = useState({ action: 'transfer', counterparty: '0xBAD', amountCents: '20000' });
  const action = useAction();
  const search = (e) => {
    e.preventDefault();
    action.run(() => api(`/api/agents/${agentToken}/alibi?${new URLSearchParams(q)}`));
  };
  return (
    <form onSubmit={search} className="mt-3">
      <div className="fw-medium small mb-1">Alibi: did I ever sign this?</div>
      <div className="row g-2">
        {Object.keys(q).map((k) => (
          <div key={k} className="col-12 col-md-4">
            <input className="form-control form-control-sm" aria-label={k} value={q[k]} onChange={(e) => setQ({ ...q, [k]: e.target.value })} />
          </div>
        ))}
      </div>
      <button className="btn btn-sm btn-secondary mt-2" disabled={action.busy}>Search signed behests</button>
      {action.result && <p className="small mt-2 mb-0 fw-medium">{action.result.statement}</p>}
      {action.error && <ErrorBox error={action.error} />}
    </form>
  );
}

export default function ReceiptsPanel({ agentToken, version }) {
  const state = useLoad(() => api(`/api/agents/${agentToken}/receipts`), `${agentToken}:${version}`);
  return (
    <section className="bh-panel bh-panel-pad mb-3">
      <h2 className="h5">Receipts</h2>
      {state.error && <ErrorBox error={state.error} onRetry={state.reload} />}
      <ul className="list-unstyled small mb-0">
        {(state.data?.receipts ?? []).map((r) => (
          <li key={r.id} className="py-1 border-top">
            <StatusChip status={r.code} /> {r.reason} · <Link to={`/verify/${r.id}`}>receipt</Link> · <Mono className="text-secondary">{r.at}</Mono>
          </li>
        ))}
        {state.data?.receipts.length === 0 && <li className="text-secondary">No checks yet.</li>}
      </ul>
      <Alibi agentToken={agentToken} />
    </section>
  );
}
