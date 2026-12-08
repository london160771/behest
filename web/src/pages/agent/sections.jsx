import { useOutletContext } from 'react-router-dom';
import ChainFacts from '../../components/ChainFacts.jsx';
import ExportPanel from '../../components/ExportPanel.jsx';
import KeysPanel from '../../components/KeysPanel.jsx';
import MandatePanel from '../../components/MandatePanel.jsx';
import OrdersPanel from '../../components/OrdersPanel.jsx';
import ReceiptsPanel from '../../components/ReceiptsPanel.jsx';

export function AgentOverview() {
  const { detail, reload } = useOutletContext();
  return (
    <div className="row g-3">
      <div className="col-12 col-xl-6">
        <ChainFacts detail={detail} />
      </div>
      <div className="col-12 col-xl-6">
        <MandatePanel detail={detail} onChange={reload} />
      </div>
    </div>
  );
}

export function AgentOrders() {
  const { detail, reload } = useOutletContext();
  return <OrdersPanel detail={detail} onChange={reload} />;
}

export function AgentKeys() {
  const { detail, reload } = useOutletContext();
  return <KeysPanel detail={detail} onChange={reload} />;
}

export function AgentReceipts() {
  const { detail, token } = useOutletContext();
  return (
    <div className="row g-3">
      <div className="col-12 col-xl-8">
        <ReceiptsPanel agentToken={token} version={detail.orders.length} />
      </div>
      <div className="col-12 col-xl-4">
        <ExportPanel detail={detail} />
      </div>
    </div>
  );
}
