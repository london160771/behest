import { Link, useParams } from 'react-router-dom';
import { ErrorBox, Icon, Loading, Mono, PageHead, Panel, Prop, StatusChip, Tag } from '../components/ui.jsx';
import ExportPanel from '../components/ExportPanel.jsx';
import KeysPanel from '../components/KeysPanel.jsx';
import MandatePanel from '../components/MandatePanel.jsx';
import OrdersPanel from '../components/OrdersPanel.jsx';
import ReceiptsPanel from '../components/ReceiptsPanel.jsx';
import { api } from '../lib/api.js';
import { useLoad } from '../lib/useLoad.js';

function cardText(checks) {
  if (!checks.hasCard) return 'None set (badge and card checks skipped)';
  return `Badge ${checks.badge ? 'valid' : 'invalid'}, card ${checks.card ? 'matches' : 'mismatch'}`;
}

function ChainFacts({ detail }) {
  const { agent, plumbing } = detail;
  return (
    <Panel icon="link" title="On Concordium testnet" end={<Tag kind="accent">Read live</Tag>}>
      <dl className="bh-props">
        <Prop icon="user" label="Owner">
          <Mono className="small">{agent.owner}</Mono>
        </Prop>
        <Prop icon="pulse" label="Registry status">
          <span className="d-inline-flex flex-wrap gap-2 align-items-center">
            <Tag>{agent.status}</Tag>
            <StatusChip status={plumbing.ok ? 'PASS' : 'FAIL'} />
          </span>
        </Prop>
        <Prop icon="card" label="Agent card">
          <span className="small">{cardText(plumbing.checks)}</span>
        </Prop>
        <Prop icon="hash" label="Anchored mandate">
          <Mono className="small">{detail.anchoredHash || 'none'}</Mono>
        </Prop>
      </dl>
    </Panel>
  );
}

export default function Agent() {
  const { token } = useParams();
  const state = useLoad(() => api(`/api/agents/${token}`), token);
  const d = state.data;
  return (
    <>
      <PageHead
        title={d ? `Agent #${d.agent.tokenId}` : 'Agent'}
        aside={
          <Link to="/app" className="btn btn-sm btn-quiet">
            <Icon name="arrowLeft" size={14} /> My agents
          </Link>
        }
      >
        <Mono className="small">{token}</Mono>
      </PageHead>
      {state.loading && !d && <Loading />}
      {state.error && <ErrorBox error={state.error} onRetry={state.reload} />}
      {d && (
        <div className="row g-3">
          <div className="col-12 col-xl-7 d-grid gap-3 align-content-start">
            <ChainFacts detail={d} />
            <MandatePanel detail={d} onChange={state.reload} />
            <OrdersPanel detail={d} onChange={state.reload} />
          </div>
          <div className="col-12 col-xl-5 d-grid gap-3 align-content-start">
            <KeysPanel detail={d} onChange={state.reload} />
            <ReceiptsPanel agentToken={token} version={d.orders.length} />
            <ExportPanel detail={d} />
          </div>
        </div>
      )}
    </>
  );
}
