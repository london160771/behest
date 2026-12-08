# Real vs. mocked — Behest

Stated plainly. The UI banner always shows **`REAL TESTNET`**. Simulated parts carry a **`SIMULATED`** tag.

> Plan as of 2026-12-08. Nothing is built yet. Each row gets its proof column filled when it is verified.

| Part | Real or mocked | Proof |
|---|---|---|
| Agent #1996 lookups (owner, active, badge, card, metadata) | Real — Concordium testnet | `evidence/gate0.json`, `test/live/registry.live.test.js` |
| Mandate hash on-chain (`behest:mandate`) | Real, or fallback B (off-chain signed mandate) — see PRD §16 | [tx hash] |
| Owner signatures (mandate, behests, check-ins, revocation) | Real — Adesope's testnet account | [signer address + recorded signature] |
| Signature verification | Real — live, against on-chain account keys | `test/signatures.test.js` (generated keys); live owner check pending Phase 3 |
| Judge Mode | Real recorded signatures, verified live on every run | [ ] |
| Wrong-signer attack | Real signature from a freshly generated test key (not the owner — that is the point) | [ ] |
| The purchase / transfer the agent performs | **Simulated** — no money moves | UI tag |
| Court disclosure in the alibi view | **Simulated** explanation | UI tag |
| Demo agent | Scripted, deterministic (no LLM) | — |

**Fallbacks:** if Concordium is unreachable, the check returns `CHAIN_UNREACHABLE` and blocks. No fallback data is ever shown as live.

**Not built:** x402 payments, per-human caps, mainnet. See `ROADMAP.md`.

This file, the UI banners, PRD §17 and the code must agree.
