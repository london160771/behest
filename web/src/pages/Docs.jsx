import { PageHead, Panel } from '../components/ui.jsx';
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

const CODES = ['CHAIN_UNREACHABLE', 'PLUMBING_FAILED', 'NOT_A_BEHEST', 'BAD_SIGNATURE', 'WRONG_SIGNER', 'MANDATE_MISMATCH', 'MANDATE_REVOKED', 'MANDATE_EXPIRED', 'OWNER_SILENT', 'OUT_OF_MANDATE', 'REPLAY'];

export default function Docs() {
  return (
    <>
      <PageHead title="Developer guide">Make your agent obey only orders its verified owner signed on Concordium.</PageHead>
      <div className="row g-3">
        <div className="col-12 col-xl-5 d-grid gap-3 align-content-start">
          <Panel icon="book" title="How it works" count={STEPS.length}>
            <ol className="bh-list">
              {STEPS.map(([title, text], i) => (
                <li key={title}>
                  <span className="bh-avatar">{i + 1}</span>
                  <div>
                    <div className="fw-medium">{title}</div>
                    <div className="bh-sub">{text}</div>
                  </div>
                </li>
              ))}
            </ol>
          </Panel>
          <Panel icon="shield" title="Check response">
            <pre className="bh-code mb-3">{'{ decision: "ALLOW" | "BLOCK", code, reason,\n  receiptId, receiptHash, plumbing }'}</pre>
            <div className="d-flex flex-wrap gap-1 mb-2">
              {CODES.map((c) => (
                <span key={c} className="bh-tag bh-tag-mono">{c}</span>
              ))}
            </div>
            <p className="bh-sub mb-0">Errors carry code, retryable and nextAction.</p>
          </Panel>
        </div>
        <div className="col-12 col-xl-7 d-grid gap-3 align-content-start">
          <Panel icon="file" title="Agent code (Node 22, no SDK)">
            <pre className="bh-code">{SAMPLE}</pre>
          </Panel>
          <SignTester />
        </div>
      </div>
    </>
  );
}
