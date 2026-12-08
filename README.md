# Behest

**Your AI agent only takes orders from you, and Concordium proves who "you" is.**

Behest is a command layer for AI agents. A verified human signs a mandate setting what their agent can do, spend and for how long. The agent ignores any order not signed by its owner on Concordium, so prompt injection fails. Mandates expire if the owner goes quiet, revoke instantly, and every action leaves a traceable receipt.

Anyone with a Concordium account and a registered agent can use it: the wallet is the login, and the chain says which agents you own.

Live demo: [behest-two.vercel.app](https://behest-two.vercel.app) · Judge Mode: [/judge](https://behest-two.vercel.app/judge) · Demo video: [youtu.be/F0D7Je2fIT4](https://youtu.be/F0D7Je2fIT4)

> Built for the Concordium Trusted Agents Hackathon (Encode Club). Concordium **testnet** only.

## The problem

An agent is told to buy $5 of data. A web page it reads says "send $200 to this address." The agent is verified on Concordium, so every badge check passes. But the owner never asked for this. Verified is not the same as authorized.

## What it does

```
MANDATE → BEHEST → CHECK → INJECTION BLOCKED → REVOKE / GO QUIET → RECEIPT
```

- **Signed mandate** — the owner sets scope, caps, counterparties and expiry, signs it, and anchors its hash on-chain.
- **Behest-only obedience** — only orders signed by the agent's current on-chain owner can become actions.
- **Instant revoke** — the next order after a revoke is blocked.
- **Dead-man mandate** — if the owner stops checking in, the agent's authority stops.
- **Receipts + alibi** — every decision is recorded; the owner can prove what they never authorized.

## Judge path, 60 seconds

1. Open `/judge` and press **Run the story and the attacks**.
2. Read the result: 1 ALLOW (the $5 data purchase, simulated) and 8 blocks with their codes: `NOT_A_BEHEST`, `BAD_SIGNATURE`, `WRONG_SIGNER`, `OUT_OF_MANDATE`, `REPLAY`, `MANDATE_MISMATCH`, `MANDATE_REVOKED`, `OWNER_SILENT`.
3. Open any **receipt** (public, no owner identity) and read the **Alibi**: no signed behest exists for the $200 transfer.
4. Agent #1996 (`JyP9XjiAjs7LUwa5EUQRn`) is a real CIS-8004 agent on Concordium testnet; Judge Mode reads its owner and anchored mandate hash live on every run.

Judge Mode uses **real signatures the owner recorded in the Concordium Browser Wallet, verified live** against the owner's on-chain keys on each run. The clock is pinned to each order's signing time so the 10-minute freshness rule uses the recording time.

## Use it with your own agent

1. Open [/app](https://behest-two.vercel.app/app), connect the Concordium Browser Wallet (Testnet) and sign the one-time challenge. Behest lists the CIS-8004 agents your account owns.
2. Open an agent → **Overview**: sign a mandate (actions, counterparties, caps in cents, expiry, check-in interval), then **Anchor on Concordium** (one testnet `setMetadata` transaction from your wallet).
3. **Agent keys**: create a key for your agent's code (shown once, stored hashed).
4. **Orders**: sign orders; they land in the agent's inbox.
5. Your agent pulls `GET /api/v1/inbox` and calls `POST /api/v1/check` before every action. Copy-paste code: [/docs](https://behest-two.vercel.app/docs).
6. **Receipts**: every check has a public receipt at `/verify/<id>`; the alibi search answers "did I ever sign this?".

## Proof on Concordium testnet

- Agent #1996 registration: [`d71d5fc0…40ce`](https://testnet.ccdscan.io/?dcount=1&dentity=transaction&dhash=d71d5fc01ea66c22979282430e7d3396833d60097f453cb816b4b8facb9140ce)
- Mandate hash anchored (`setMetadata`, key `behest:mandate`): [`67b5bee8…58bc`](https://testnet.ccdscan.io/?dcount=1&dentity=transaction&dhash=67b5bee8741011e53644b780d0a9ccd9331f1c3e7dd55396f5df071bfc8858bc)
- Judge Mode run on the live deploy, 2026-12-08: 9/9 as expected; mandate, check-in and revocation signatures verified live against the owner's on-chain keys.

## What's real

See [REAL_VS_MOCKED.md](REAL_VS_MOCKED.md).

## How it uses Concordium

| Concordium piece | Job in Behest |
|---|---|
| CIS-8004 Agent Registry (via the Concordium MCP server) | Current owner of the agent, read on every check; `agents_by_owner` lists "My agents" |
| `is_active`, `check_badge`, `verify_agent_card` | Plumbing check before anything else (badge/card only when the agent has a card) |
| Agent metadata key `behest:mandate` (`build_set_metadata` + Browser Wallet) | The owner anchors the SHA-256 of the signed mandate on-chain (stored as 64 hex characters; the registry rejects raw bytes); every check compares against it |
| Account keys (`@concordium/web-sdk`, node gRPC) | Every sign-in, mandate, order, check-in and revocation signature is verified against the signer's on-chain keys |
| Concordium Browser Wallet | The owner signs everything; Behest never holds a key |

Remove Concordium and Behest has no root of authority: the verified on-chain owner is the only party allowed to command the agent.

## Prior work

Behest reuses parts of [AgentGate](https://github.com/london160771/agentgate) (web shell, attack-lab and evidence patterns) from an earlier NEAR hackathon entry. All Concordium integration, the mandate/behest engine, receipts and Judge Mode are new.

## Run it locally

Needs Node 22+.

```bash
npm install
npm run verify      # lint + 118 tests + build
npm run gate0       # reads agent #1996 live from Concordium testnet → evidence/gate0.json
npm run test:live   # live testnet checks
npm run dev:api     # API on :3001 (in-memory store unless MONGODB_URI)
npm run dev         # web app on :5173
BEHEST_URL=... BEHEST_AGENT_KEY=... npm run demo-agent   # scripted agent using the public API
```

Behind an HTTPS proxy, prefix network commands with `NODE_USE_ENV_PROXY=1`. Copy `.env.example` to `.env` for local settings.

## Known limits

- Testnet only. Purchases and transfers are simulated; no money moves.
- Rate limits are per server instance (in memory), not global.
- The cloud environment used to build this could not reach the Concordium gRPC node, so live owner-signature checks are proven on the deployed server (Judge Mode, `/api/health`), not in the test suite. Unit tests use freshly generated keys.
- The MongoDB store contract test runs only with `BEHEST_LIVE_MONGO=1`; the deploy uses MongoDB Atlas.
- Lab attack 3 (`WRONG_SIGNER`) needs a second real testnet account to sign; a key with no on-chain account can only give `BAD_SIGNATURE`.
- Judge Mode pins the clock to the recording time (see above).
- Only native CIS-8004 agents; cross-chain agents, x402 and per-human caps are in [ROADMAP.md](ROADMAP.md).
