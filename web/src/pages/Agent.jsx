import { Link, useParams } from 'react-router-dom';
import { ErrorBox, Loading, Mono, PageHead, StatusChip } from '../components/ui.jsx';
import ExportPanel from '../components/ExportPanel.jsx';
import KeysPanel from '../components/KeysPanel.jsx';
import MandatePanel from '../components/MandatePanel.jsx';
import OrdersPanel from '../components/OrdersPanel.jsx';
import ReceiptsPanel from '../components/ReceiptsPanel.jsx';
import { api } from '../lib/api.js';
import { useLoad } from '../lib/useLoad.js';

function ChainFacts({ detail }) {
  const { agent, plumbing } = detail;
  return (
    <section className="bh-panel bh-panel-pad mb-3">
      <h2 className="h5">On Concordium testnet (live)</h2>
      <ul className="small mb-0">
        <li>Owner: <Mono>{agent.owner}</Mono></li>
        <li>Status: {agent.status} · Registry check: <StatusChip status={plumbing.ok ? 'PASS' : 'FAIL'} kind={plumbing.ok ? 'allow' : 'blocked'} /></li>
        <li>Agent card: {plumbing.checks.hasCard ? `badge ${plumbing.checks.badge ? 'valid' : 'invalid'}, card ${plumbing.checks.card ? 'matches' : 'mismatch'}` : 'none set (badge/card checks skipped)'}</li>
        <li>Anchored mandate hash (<code>behest:mandate</code>): <Mono>{detail.anchoredHash || 'none'}</Mono></li>
      </ul>
    </section>
  );
}

export default function Agent() {
  const { token } = useParams();
  const state = useLoad(() => api(`/api/agents/${token}`), token);
  const d = state.data;
  return (
    <>
      <PageHead title={d ? `Agent #${d.agent.tokenId}` : 'Agent'} aside={<Link to="/app">← My agents</Link>}>
        <Mono>{token}</Mono>
      </PageHead>
      {state.loading && !d && <Loading />}
      {state.error && <ErrorBox error={state.error} onRetry={state.reload} />}
      {d && (
        <div className="row g-3">
          <div className="col-12 col-lg-7">
            <ChainFacts detail={d} />
            <MandatePanel detail={d} onChange={state.reload} />
            <OrdersPanel detail={d} onChange={state.reload} />
          </div>
          <div className="col-12 col-lg-5">
            <KeysPanel detail={d} onChange={state.reload} />
            <ReceiptsPanel agentToken={token} version={d.orders.length} />
            <ExportPanel detail={d} />
          </div>
        </div>
      )}
    </>
  );
}
