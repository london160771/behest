import { Link } from 'react-router-dom';
import { PageHead } from '../components/ui.jsx';

const FLOW = ['MANDATE', 'BEHEST', 'CHECK', 'INJECTION BLOCKED', 'REVOKE / GO QUIET', 'RECEIPT'];

export default function Home() {
  return (
    <>
      <PageHead title="Your AI agent only takes orders from you.">Concordium proves who “you” is. Anything else your agent reads is data, never a command.</PageHead>
      <ol className="bh-flow list-unstyled d-flex flex-wrap gap-2">
        {FLOW.map((step) => (
          <li key={step} className="bh-flow-step font-monospace">
            {step}
          </li>
        ))}
      </ol>
      <div className="d-flex gap-2 mt-4">
        <Link className="btn btn-primary" to="/app">
          Open app
        </Link>
        <Link className="btn btn-secondary" to="/judge">
          Try the demo
        </Link>
      </div>
    </>
  );
}
