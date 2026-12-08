# Real vs. mocked — Behest

Stated plainly. The UI banner always shows **`REAL TESTNET`**. Simulated parts carry a **`SIMULATED`** tag.

> Status 2026-12-08: deployed at https://behest-two.vercel.app; owner signatures recorded; Judge Mode verified live. Proof column filled only when verified.

| Part | Real or mocked | Proof |
|---|---|---|
| Agent #1996 lookups (owner, active, badge, card, metadata) | Real — Concordium testnet | `evidence/gate0.json`, `test/live/registry.live.test.js` |
| Mandate hash on-chain (`behest:mandate`) | Real — anchored by the owner's wallet as 64 hex characters | tx [`67b5bee8…58bc`](https://testnet.ccdscan.io/?dcount=1&dentity=transaction&dhash=67b5bee8741011e53644b780d0a9ccd9331f1c3e7dd55396f5df071bfc8858bc); read back by `get_metadata` on every check |
| Owner signatures (mandate, behests, check-ins, revocation) | Real — owner `3FvSBSq…ZkkV1VZ`, recorded 2026-12-08 in the Concordium Browser Wallet | `config/demo-fixtures.json` |
| Signature verification | Real — live, against on-chain account keys | `test/signatures.test.js` (generated keys); live on the deploy: owner sign-in, orders and Judge Mode (3/3 owner signatures valid) |
| Judge Mode | Real recorded signatures, verified live on every run; clock pinned to recording time | `test/judge.test.js` (test keys); live run on https://behest-two.vercel.app/judge 2026-12-08: 9/9 as expected, 3/3 owner signatures valid |
| Wrong-signer attack | Unit tests: generated key. Judge Mode: a second real testnet account `4B48uit…ZT5` (a key with no on-chain account cannot verify) | `test/check.test.js` |
| The purchase / transfer the agent performs | **Simulated** — no money moves | UI tag |
| Court disclosure in the alibi view | **Simulated** explanation | UI tag |
| Demo agent | Scripted, deterministic (no LLM) | — |

**Fallbacks:** if Concordium is unreachable, the check returns `CHAIN_UNREACHABLE` and blocks. No fallback data is ever shown as live.

**Not built:** x402 payments, per-human caps, mainnet. See `ROADMAP.md`.

This file, the UI banners, PRD §17 and the code must agree.
