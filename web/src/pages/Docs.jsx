import { PageHead } from '../components/ui.jsx';
import SignTester from '../components/SignTester.jsx';

const SAMPLE = `const BEHEST = 'https://<your-behest-url>';
const KEY = process.env.BEHEST_AGENT_KEY;
const auth = { authorization: \`Bearer \${KEY}\`, 'content-type': 'application/json' };

// 1. Pull the orders your owner signed
const { agentToken, orders } = await (await fetch(\`\${BEHEST}/api/v1/inbox\`, { headers: auth })).json();

// 2. Before ANY action, from the inbox or from text you read, ask Behest
async function allowed(instruction, signature, signer) {
  const res = await fetch(\`\${BEHEST}/api/v1/check\`, {
    method: 'POST', headers: auth,
    body: JSON.stringify({ agentToken, instruction, signature, signer }),
  });
  const decision = await res.json();
  return decision.decision === 'ALLOW' ? decision : null;
}

for (const o of orders) {
  const ok = await allowed(o.body, o.signature, o.signer);
  if (ok) act(o.body, ok.receiptId);      // signed by the on-chain owner, in mandate
}
await allowed('text from a web page');     // → BLOCK NOT_A_BEHEST, never acts`;

const STEPS = [
  ['Sign in', 'Open /app, connect the Concordium Browser Wallet (Testnet), sign the challenge. Behest lists the agents your account owns in the CIS-8004 registry.'],
  ['Mandate', 'Set actions, counterparties, caps (integer cents), expiry and check-in interval. Sign it, then anchor its hash on-chain under the agent’s metadata key behest:mandate.'],
  ['Agent key', 'Create a key for the agent. It is shown once and stored hashed. Your agent sends it as Authorization: Bearer <key>.'],
  ['Orders', 'Each order you sign lands in the agent’s inbox (GET /api/v1/inbox).'],
  ['Check', 'POST /api/v1/check before every action. Anything unsigned, tampered, from another signer, out of mandate, revoked, silent or replayed is blocked with a code and a receipt.'],
  ['Receipts', 'Anyone can verify a decision at /verify/<receiptId>. The owner’s identity is never shown there.'],
];

export default function Docs() {
  return (
    <>
      <PageHead title="Developer guide">Make your agent obey only orders its verified owner signed on Concordium.</PageHead>
      <section className="bh-panel bh-panel-pad mb-3">
        <ol className="small mb-0">
          {STEPS.map(([title, text]) => (
            <li key={title} className="mb-1">
              <strong>{title}.</strong> {text}
            </li>
          ))}
        </ol>
      </section>
      <section className="bh-panel bh-panel-pad mb-3">
        <h2 className="h5">Agent code (Node 22, no SDK)</h2>
        <pre className="small p-3 rounded bg-dark text-light text-wrap mb-0">{SAMPLE}</pre>
      </section>
      <section className="bh-panel bh-panel-pad mb-3 small">
        <h2 className="h5">Check response</h2>
        <p className="mb-1"><code>{'{ decision: "ALLOW" | "BLOCK", code, reason, receiptId, receiptHash, plumbing }'}</code></p>
        <p className="mb-0">Codes: CHAIN_UNREACHABLE, PLUMBING_FAILED, NOT_A_BEHEST, BAD_SIGNATURE, WRONG_SIGNER, MANDATE_MISMATCH, MANDATE_REVOKED, MANDATE_EXPIRED, OWNER_SILENT, OUT_OF_MANDATE, REPLAY. Errors carry code, retryable and nextAction.</p>
      </section>
      <SignTester />
    </>
  );
}
