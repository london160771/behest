# PROJECT_STATE — Behest

> Where the project actually stands. Progress log, not requirements (those live in `PRD.md`).
> Update at the end of every phase. Only write what was verified.
> If this file and the repo disagree, the repo wins.

**Last updated:** 2026-12-08 · **By:** Claude (chat) · **Commit:** docs only

---

## 1. Right now

- **Active phase:** Phase 0 — Import + Gate 0 (PRD §27)
- **Status:** Not started
- **Next step:** Coding agent imports AgentGate parts and runs Gate 0
- **Blocked by:** nothing

## 2. Phase tracker

| Phase (PRD §27) | Status | Verified on | Commit | Manual step |
|---|---|---|---|---|
| 0 — Import + Gate 0 | Not started | | | only if network blocked |
| 1 — Core engine | Not started | | | — |
| 2 — API + deploy | Not started | | | Vercel + MongoDB Atlas |
| 3 — Owner dashboard (real wallet) | Not started | | | Adesope signs |
| 4 — Demo agent, docs, lab, Judge Mode | Not started | | | — |
| 5 — README + submission text | Not started | | | Video |
| 6 — P1 extras | Not started | | | — |

## 3. Last verification

| Check | Command | Result | Date |
|---|---|---|---|
| Full gate | `npm run verify` | not run yet | |
| Tests | `npm test` | not run yet | |
| Live testnet | `npm run test:live` | not run yet | |
| UI at 390px | screenshot | not run yet | |
| Seeded scenario (PRD §19) | `/api/judge/run` | not run yet | |

## 4. What works (verified)

- Agent #1996 registered on Concordium testnet by Adesope (2026-12-08, 1:57 AM local): native, active, owner `3FvSBSqEhwGt5VtZFJXEJ39LFHFgkGXLHe7APfsDzszZkkV1VZ`. Verified by screenshot of the testnet registry, not yet by code.

## 5. Real vs mocked right now

Nothing built yet. See `REAL_VS_MOCKED.md` for the plan.

## 6. Live proof

| Item | Value |
|---|---|
| Live URL | none yet |
| Judge Mode | none yet |
| Network | Concordium testnet |
| Agent | #1996 · DID `ccd:4221332d34e1694168c2a0c0b3fd0f27/cis-2:JyP9XjiAjs7LUwa5EUQRn` · token `JyP9XjiAjs7LUwa5EUQRn` |
| Owner account | `3FvSBSqEhwGt5VtZFJXEJ39LFHFgkGXLHe7APfsDzszZkkV1VZ` |
| On-chain metadata hash (registration) | `0x3f673a071d7416a18f81f369b45bfda0fa1f2bfa7c543dde334c6a23ec3c5ac4` |
| Metadata URL | not set |
| Real transactions | registration only (hash not recorded yet) |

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

- Exact deadline time not confirmed.
- Cloud network access to Concordium hosts not yet tested.

## 9. Handoff notes

- **Read first:** `CLAUDE.md`, PRD §11, §14, §16, §27, then this file.
- **Branch:** `main` · **Uncommitted work:** no
- **Env vars needed:** `MONGODB_URI` (Phase 2), `CONCORDIUM_MCP_URL`, `CONCORDIUM_NETWORK=testnet`, `CONCORDIUM_GRPC_URL` (names only)
- **Watch out for:** never revoke agent #1996; you cannot sign as the owner.

## 10. Build log

- **2026-12-08** — PRD updated: multi-user product (wallet sign-in, my agents from chain, agent keys, inbox, public receipt verify)
- **2026-12-08** — docs created (PRD, CLAUDE, PROJECT_STATE, ROADMAP, REAL_VS_MOCKED, README)
