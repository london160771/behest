import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ErrorBox, Icon, Mono, Panel, StatusChip } from './ui.jsx';
import { useAction } from './useAction.js';
import { api } from '../lib/api.js';
import { useLoad } from '../lib/useLoad.js';

const ALIBI_LABELS = { action: 'Action', counterparty: 'Counterparty', amountCents: 'Cents' };

function Alibi({ agentToken }) {
  const [q, setQ] = useState({ action: 'transfer', counterparty: '0xBAD', amountCents: '20000' });
  const action = useAction();
  const search = (e) => {
    e.preventDefault();
    action.run(() => api(`/api/agents/${agentToken}/alibi?${new URLSearchParams(q)}`));
  };
  return (
    <form onSubmit={search} className="mt-3 pt-3 border-top">
      <div className="fw-medium mb-2">Alibi: did I ever sign this?</div>
      <div className="row g-2">
        {Object.keys(q).map((k) => (
          <label key={k} className="col-12 col-md-4 bh-field">
            {ALIBI_LABELS[k]}
            <input className="form-control form-control-sm" value={q[k]} onChange={(e) => setQ({ ...q, [k]: e.target.value })} />
          </label>
        ))}
      </div>
      <button className="btn btn-sm btn-secondary mt-2" disabled={action.busy}>
        <Icon name="search" size={14} /> Search signed orders
      </button>
      {action.result && <div className="bh-note mt-2 fw-medium">{action.result.statement}</div>}
      {action.error && <ErrorBox error={action.error} />}
    </form>
  );
}

export default function ReceiptsPanel({ agentToken, version }) {
  const state = useLoad(() => api(`/api/agents/${agentToken}/receipts`), `${agentToken}:${version}`);
  const receipts = state.data?.receipts ?? [];
  return (
    <Panel icon="receipt" title="Receipts" count={receipts.length}>
      {state.error && <ErrorBox error={state.error} onRetry={state.reload} />}
      <ul className="bh-list">
        {receipts.map((r) => (
          <li key={r.id}>
            <StatusChip status={r.code} />
            <div className="flex-grow-1 min-w-0 small">
              <div>{r.reason}</div>
              <Mono className="text-secondary">{r.at}</Mono>
            </div>
            <Link to={`/verify/${r.id}`} className="small text-nowrap">
              Verify
            </Link>
          </li>
        ))}
        {state.data && receipts.length === 0 && <li className="bh-sub">No checks yet.</li>}
      </ul>
      <Alibi agentToken={agentToken} />
    </Panel>
  );
}
