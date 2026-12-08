# PROJECT_STATE — Behest

> Where the project actually stands. Progress log, not requirements (those live in `PRD.md`).
> Update at the end of every phase. Only write what was verified.
> If this file and the repo disagree, the repo wins.

**Last updated:** 2026-12-08 · **By:** Claude Code · **Commit:** Phase 5

---

## 1. Right now

- **Active phase:** Phase 5 — submission-ready (PRD §27)
- **Status:** Phases 0–4 done and live; Phase 5 docs done except the video link
- **Next step:** add the demo video link to README + submission; Adesope submits on Encode
- **Blocked by:** demo video (separate thread). Deadline: Wed 9 Dec 2026, 23:59 Africa/Casablanca (UTC+0), per the Encode form

## 2. Phase tracker

| Phase (PRD §27) | Status | Verified on | Commit | Manual step |
|---|---|---|---|---|
| 0 — Import + Gate 0 | Done | 2026-12-08 | see git log | none needed |
| 1 — Core engine | Done | 2026-12-08 | see git log | — |
| 2 — API + deploy | Done; live at https://behest-two.vercel.app, `/api/health` ok | 2026-12-08 | see git log | Vercel + Atlas (done by Adesope) |
| 3 — Owner dashboard (real wallet) | Done; owner signed in, signed 2 mandates, anchored one on chain, check-in, orders, revocations on the live deploy | 2026-12-08 | 4555e21, b3a136a | Adesope signed |
| 4 — Demo agent, docs, lab, Judge Mode | Done; live Judge run 9/9 with recorded signatures | 2026-12-08 | f9d24f8 | |
| 5 — README + submission text | Done except video link (`SUBMISSION.md`) | 2026-12-08 | see git log | Video |
| 6 — P1 extras | Not started | | | — |

## 3. Last verification

| Check | Command | Result | Date |
|---|---|---|---|
| Full gate | `npm run verify` | pass (lint 0 warnings, 118 tests, build) | 2026-12-08 |
| Tests | `npm test` | 118/118 pass | 2026-12-08 |
| Live testnet | `npm run test:live` | 2/2 pass (one earlier run failed with upstream 429, see §8) | 2026-12-08 |
| Gate 0 | `npm run gate0` | PASS → `evidence/gate0.json` | 2026-12-08 |
| UI at 390px | Playwright screenshots (sample data + live /judge) | no page errors; sidebar becomes a drawer | 2026-12-08 |
| Seeded scenario (PRD §19) | `POST /api/judge/run` on the live deploy | 9/9 as expected, 3/3 owner signatures valid, alibi none | 2026-12-08 |

## 4. What works (verified)

- Agent #1996 read live from testnet by code (`npm run gate0`, `npm run test:live`): Active, owner `3FvSBSqEhwGt5VtZFJXEJ39LFHFgkGXLHe7APfsDzszZkkV1VZ`, registered 2026-12-08T01:57:23Z, no `agent_uri`.
- `agents_by_owner` returns #1996 for its owner (indexer works on testnet).
- `build_set_metadata` returns an unsigned `CIS-8004.setMetadata` payload for key `behest:mandate` (not sent).
- Web shell from AgentGate builds (Home page, REAL TESTNET banner).
- Core engine (tests, no network): canonical JSON + SHA-256, mandate/behest schemas (integer cents), mandate state machine, `decide()` with all §11 rules in order, receipts with hash.
- Signatures: `@concordium/web-sdk` `signMessage` → `verifyMessageSignature` round-trip with generated keys; tampered bytes and wrong account fail (`test/signatures.test.js`).
- Check service (`api/_lib/check.js`): seeded scenario gives ALLOW + the 8 lab codes in order; 3 concurrent same-nonce checks → exactly 1 ALLOW; concurrent behests cannot overspend; one receipt per check (`test/check.test.js`).
- API (`api/index.js`, one Vercel function + router): all PRD §14 endpoints except `/api/judge/run` (Phase 4). Wallet sign-in with one-time challenges, httpOnly session cookie, live on-chain ownership guard, hashed agent keys, inbox, check, public receipts, alibi, rate limits. Isolation tests: owner A cannot touch agent B; key A cannot read inbox B; on-chain transfer removes access (`test/api.*.test.js`).
- Local API against real testnet (memory store): `/api/v1/check` on agent #1996 with an unsigned instruction → `NOT_A_BEHEST` + receipt id.
- Owner dashboard `/app` (wallet sign-in, My agents), `/app/:token` (live chain facts, mandate sign + anchor via wallet `sendTransaction`, check-in, revoke, signed orders, agent keys, receipts, alibi), `/verify/:id`. Rendered at 390px with no page errors (mocked API data in a local browser run; real wallet flow not yet run).
- Wallet anchoring: a hand-built parameter type schema for `CIS-8004.setMetadata` serializes the MCP `parameter_json` to exactly the MCP `parameter_hex` (`test/setMetadataSchema.test.js`).
- Judge Mode: `POST /api/judge/run` + `/judge`. With fixtures made by generated test keys it gives exactly ALLOW + the 8 lab codes in §18 order, 9 receipts, alibi "none" (`test/judge.test.js`). Live run with the recorded signatures in `config/demo-fixtures.json` (2026-12-08): 9/9 as expected, owner signatures valid, alibi "none".
- `/docs` developer guide with copy-paste agent code and a "sign an order with any wallet" tester (gives WRONG_SIGNER for non-owners). `npm run demo-agent` (scripts/demo-agent.js) pulls the inbox and checks each order plus an injected page text via the public API.
- Stores: in-memory and MongoDB with the same contract (Mongo contract test runs in `test:live` only with `BEHEST_LIVE_MONGO=1`; not run. The live deploy uses Atlas: `/api/health` reports `store: mongo`, and wallet sign-in, mandates, orders and receipts persisted across requests).

## 5. Real vs mocked right now

Chain reads, anchoring and every signature are real (testnet). Purchases/transfers and the court-disclosure path are SIMULATED and tagged in the UI. See `REAL_VS_MOCKED.md`.

## 6. Live proof

| Item | Value |
|---|---|
| Live URL | https://behest-two.vercel.app (Vercel + MongoDB Atlas). `/api/health` 2026-12-08 13:33 UTC: ok, MCP and gRPC node reachable, store mongo |
| Judge Mode | https://behest-two.vercel.app/judge — live 9/9 as expected (2026-12-08) |
| Network | Concordium testnet |
| Agent | #1996 · DID `ccd:4221332d34e1694168c2a0c0b3fd0f27/cis-2:JyP9XjiAjs7LUwa5EUQRn` · token `JyP9XjiAjs7LUwa5EUQRn` |
| Owner account | `3FvSBSqEhwGt5VtZFJXEJ39LFHFgkGXLHe7APfsDzszZkkV1VZ` |
| On-chain metadata hash (registration) | `0x3f673a071d7416a18f81f369b45bfda0fa1f2bfa7c543dde334c6a23ec3c5ac4` |
| Metadata URL | not set |
| Real transactions | registration `d71d5fc0…40ce`; mandate anchor (setMetadata `behest:mandate`) succeeded 2026-12-08; two earlier raw-byte anchors rejected -7208 (`a756d526…f2f5`, `7018d66f…a8b7`) |

## 7. Demo recordings (PRD §22)

| Act | Recorded? | File / link | Date |
|---|---|---|---|
| 1 — Dangerous default | no | | |
| 2 — Twist | no | | |
| 3 — New way | no | | |
| 4 — Break it | no | | |
| 5 — Control returns | no | | |
| 6 — Receipts + alibi | no | | |

## 8. Known issues and limitations

- Two raw-byte anchor transactions were rejected by the registry (`InvalidMetadata` -7208) before the hex-text fix (PRD §16).
- The wallet only lets a site use accounts connected to it; signing as a second account needs that account connected to the site.
- The cloud build env reaches the MCP server but **not** the gRPC node (`grpc.testnet.concordium.com:20000`, proxy limitation). Account-key reads for signature checks can only be tested live on the deployed server (PRD §16).
- Agent #1996 has no Agent Card, so `check_badge` reports `badge_valid:false`; plumbing skips badge/card checks for agents without `agent_uri` (PRD §16).
- One `test:live` run failed with an upstream `429 Too Many Requests` from the MCP server's node (mapped to `CHAIN_UNREACHABLE`); the rerun 20 s later passed.

## 9. Handoff notes

- **Read first:** `CLAUDE.md`, PRD §11, §14, §16, §27, then this file.
- **Branch:** `main` · **Uncommitted work:** no
- **Env vars needed:** `MONGODB_URI` (Phase 2), `CONCORDIUM_MCP_URL`, `CONCORDIUM_NETWORK=testnet`, `CONCORDIUM_GRPC_URL` (names only)
- **Watch out for:** never revoke agent #1996; you cannot sign as the owner.

## 10. Build log

- **2026-12-08** — Phase 4 built (judge runner, /judge, /docs, demo agent); waits on recorded signatures.
- **2026-12-08** — Phase 5: README, REAL_VS_MOCKED, PROJECT_STATE, SUBMISSION.md; fresh-clone verify.
- **2026-12-08** — UI: sidebar layout, agent sub-pages. Deployed (Vercel + Atlas). Anchor value fixed to hex text. Owner signatures recorded; live Judge 9/9.
- **2026-12-08** — Phase 3 dashboard built; acceptance waits on deploy + real wallet signing.
- **2026-12-08** — Phase 2 code done (105 tests); Vercel project creation via connector was refused by the session's permission check, so deploy is manual.
- **2026-12-08** — Phase 1 done: core engine, signatures, stores, check service; 82 tests.
- **2026-12-08** — Phase 0 done: AgentGate web shell imported, MCP client + registry adapter, Gate 0 PASS, PRD §16 updated with evidence.
- **2026-12-08** — PRD updated: multi-user product (wallet sign-in, my agents from chain, agent keys, inbox, public receipt verify)
- **2026-12-08** — docs created (PRD, CLAUDE, PROJECT_STATE, ROADMAP, REAL_VS_MOCKED, README)
