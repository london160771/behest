import { useParams } from 'react-router-dom';
import { ErrorBox, Loading, Mono, PageHead, StatusChip } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { useLoad } from '../lib/useLoad.js';

const ROWS = [
  ['Agent', 'agentToken'],
  ['Mandate hash', 'mandateHash'],
  ['Instruction hash', 'instructionHash'],
  ['Signed', 'signed'],
  ['Checked at', 'at'],
  ['Receipt hash', 'receiptHash'],
];

export default function Verify() {
  const { id } = useParams();
  const state = useLoad(() => api(`/api/v1/receipts/${id}`), id);
  const r = state.data?.receipt;
  return (
    <>
      <PageHead title="Receipt">Public proof of one Behest decision. The owner’s identity is never shown here.</PageHead>
      {state.loading && !r && <Loading what="Loading receipt" />}
      {state.error && <ErrorBox error={state.error} onRetry={state.reload} />}
      {r && (
        <section className="bh-panel bh-panel-pad">
          <div className="mb-3">
            <StatusChip status={r.decision} /> <StatusChip status={r.code} /> <span className="small">{r.reason}</span>
          </div>
          <dl className="row small mb-0">
            {ROWS.map(([label, key]) => (
              <div key={key} className="col-12 d-flex flex-wrap gap-2 py-1 border-top">
                <dt className="fw-medium" style={{ minWidth: 140 }}>{label}</dt>
                <dd className="mb-0"><Mono>{String(r[key] ?? '—')}</Mono></dd>
              </div>
            ))}
          </dl>
          <p className="small mt-3 mb-0">{state.data.hashValid ? 'Receipt hash recomputed by the server: matches.' : 'Receipt hash does NOT match its contents.'}</p>
        </section>
      )}
    </>
  );
}
