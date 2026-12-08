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
    </>
  );
}
