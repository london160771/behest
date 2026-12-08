# Behest

**Your AI agent only takes orders from you, and Concordium proves who "you" is.**

Behest is a command layer for AI agents. A verified human signs a mandate setting what their agent can do, spend and for how long. The agent ignores any order not signed by its owner on Concordium, so prompt injection fails. Mandates expire if the owner goes quiet, revoke instantly, and every action leaves a traceable receipt.

Anyone with a Concordium account and a registered agent can use it: the wallet is the login, and the chain says which agents you own.

Live demo: [ ] · Judge Mode: [ ] · Demo video: [ ]

> Built for the Concordium Trusted Agents Hackathon (Encode Club). Concordium **testnet** only. Work in progress — this README is finished in Phase 5.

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

[Filled in Phase 5]

## What's real

See [REAL_VS_MOCKED.md](REAL_VS_MOCKED.md).

## How it uses Concordium

[Filled in Phase 5 — see PRD §15]

## Prior work

Behest reuses parts of [AgentGate](https://github.com/london160771/agentgate) (web shell, attack-lab and evidence patterns) from an earlier NEAR hackathon entry. All Concordium integration, the mandate/behest engine, receipts and Judge Mode are new.

## Run it locally

Needs Node 22+.

```bash
npm install
npm run verify      # lint + tests + build
npm run gate0       # reads agent #1996 live from Concordium testnet → evidence/gate0.json
npm run test:live   # live testnet checks
npm run dev         # web app
```

Behind an HTTPS proxy, prefix network commands with `NODE_USE_ENV_PROXY=1`. Copy `.env.example` to `.env` for local settings.

## Known limits

[Filled in Phase 5]
