import { useParams } from 'react-router-dom';
import { ErrorBox, Icon, Loading, Mono, PageHead, Panel, Prop, StatusChip } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { useLoad } from '../lib/useLoad.js';

const ROWS = [
  ['bot', 'Agent', 'agentToken'],
  ['file', 'Mandate hash', 'mandateHash'],
  ['hash', 'Instruction hash', 'instructionHash'],
  ['key', 'Signed', 'signed'],
  ['clock', 'Checked at', 'at'],
  ['receipt', 'Receipt hash', 'receiptHash'],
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
        <Panel
          icon="receipt"
          title="Decision"
          end={
            <span className="d-inline-flex gap-2">
              <StatusChip status={r.decision} />
              <StatusChip status={r.code} />
            </span>
          }
        >
          <div className="bh-note mb-3">{r.reason}</div>
          <dl className="bh-props">
            {ROWS.map(([icon, label, key]) => (
              <Prop key={key} icon={icon} label={label}>
                <Mono className="small">{String(r[key] ?? '—')}</Mono>
              </Prop>
            ))}
          </dl>
          <div className={`d-flex align-items-center gap-2 mt-3 small ${state.data.hashValid ? 'text-success' : 'text-danger'}`}>
            <Icon name={state.data.hashValid ? 'check' : 'alert'} />
            {state.data.hashValid ? 'Receipt hash recomputed by the server: matches.' : 'Receipt hash does NOT match its contents.'}
          </div>
        </Panel>
      )}
    </>
  );
}
