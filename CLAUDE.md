# CLAUDE.md — Behest

> Single rules file for every agent. Points to PRD sections, never copies them.
> Codex: start prompts with "Read CLAUDE.md and PRD.md first."

## 1. What this is

**Behest** — a multi-user command layer for AI agents: an agent only obeys orders signed by its verified on-chain owner on Concordium. Everything else is data.
**This is a real multi-user product**, not a single-user demo. Wallet = login, chain = ownership. Agent #1996 is only the seeded demo workspace for `/judge`.
Tagline: Your AI agent only takes orders from you, and Concordium proves who "you" is.
Hackathon: Concordium Trusted Agents Hackathon (Encode Club). Deadline: Wed 9 Dec 2026, 23:59 Africa/Casablanca (UTC+0), per the Encode form. **Internal cutoff: 9 Dec 10:00 WAT.**
Network: **Concordium testnet only.** Agent: **#1996**.

Memorable flow: `MANDATE → BEHEST → CHECK → INJECTION BLOCKED → REVOKE / GO QUIET → RECEIPT`

Core guarantee: **Unsigned or out-of-mandate instructions never become actions. Unknown state never becomes ALLOW.**

## 2. Source of truth

One source of truth for requirements: **`PRD.md`**. Read in this order:
1. `PRD.md` — the section for the part you are building.
2. `PROJECT_STATE.md` — what is actually done.
3. The code. The repo beats any summary.

- Cite the PRD section you build against (e.g. "PRD §11").
- If Concordium, a library or the cloud environment behaves differently from the PRD: fix the PRD, log the raw evidence in PRD §16, then continue. Never build on a premise you know is false.
- Update `PROJECT_STATE.md` at the end of every phase.

## 3. Resolved decisions

Live in **PRD §16**. Settled. Reopen only with new evidence, logged there.

## 4. Commands

Created in Phase 0. Keep this list in sync with `package.json`.

```bash
npm install          # install (root, workspaces if used)
npm run dev          # web (Vite, proxies /api to :3001)
npm run dev:api      # API locally (memory store unless MONGODB_URI)
npm test             # unit + integration tests (no network)
npm run test:live    # live testnet checks (network)
npm run lint         # zero warnings
npm run build        # production build
npm run verify       # lint + test + build — THE gate
npm run gate0        # Gate 0 script, writes evidence/gate0.json
```

## 5. Scope

P0 / P1 / Never: **PRD §26**. Screens: **PRD §21**. Endpoints: **PRD §14**.
- New ideas go to `ROADMAP.md`, never into the build.
- No extra screens or endpoints.

## 6. Invariants

All in **PRD §11**, checked in that exact order. Always:
- **Fail closed.** Unreachable chain or unverifiable signature = BLOCK.
- Owner is read from chain on every check. Never trust a cached owner as truth.
- Every record is scoped by `agentToken`. Every owner action checks session account == on-chain owner. Write isolation tests for every new endpoint.
- Never hardcode agent #1996 or Adesope's account outside the demo-workspace config.
- Money is integer cents. No floats.
- Nonce uniqueness is enforced by a unique index, not read-then-write.
- Every check writes exactly one receipt.
- Structured errors only: `code`, `retryable`, `nextAction`. No swallowed errors.

## 7. Honesty rules

- Never fabricate data, signatures, tx hashes, receipts, test counts or screenshots.
- Purchases/transfers are **SIMULATED** — always labelled. The checks are real.
- Judge Mode uses **real recorded signatures, verified live** — say exactly that.
- Keep `REAL_VS_MOCKED.md`, UI banners and code in agreement.
- Report test counts only after they pass. Same numbers everywhere.
- Never delete failed runs. List them as limitations.

## 8. Gotchas

- **Cloud environment:** network may be allowlisted. If a Concordium host is blocked, stop and give Adesope the manual network guide (§10). Do not fake reads.
- **No private keys.** The owner signs in the Concordium Browser Wallet on his machine. You cannot sign as the owner. Tests use freshly generated keys.
- **NEVER call `build_revoke` on agent #1996.** CIS-8004 revoke is permanent.
- Concordium MCP server: `https://agent-registry-mcp.concordium.com/mcp` (JSON-RPC 2.0). Call `tools/list` first; use the real schemas. Transaction builders return unsigned payloads.
- `@concordium/web-sdk`: confirm the installed version's API for message signature verification and account info before use.
- React 19: no `Date.now()` / `Math.random()` during render.
- Vite: `VITE_` vars ship to the browser. `MONGODB_URI` must never be `VITE_`.
- Bootstrap only. No Tailwind.
- Node ≥ 22 (AgentGate used `node --test` + vitest; keep what works).

## 9. Code quality

- No comments; clear names. Files under ~200 lines.
- Pure `core/`, effects in `chain/`, `store/`, `api/`.
- No dead code, TODOs or magic numbers (constants in config).
- Pin dependency versions. Avoid new dependencies unless needed.
- Preserve working behavior. Don't rewrite completed phases.
- Tests for every invariant, attack and money calculation.

## 10. Phase workflow — continuous build

Phases are in **PRD §27**. Build them one after another without waiting for approval:

1. Name the phase and its acceptance criteria.
2. Build only that phase.
3. Run `npm run verify` and read the real output (exit code of your command, not of `tail`).
4. Check the result against the PRD acceptance criteria. If it does not match, fix it before moving on.
5. Update `PROJECT_STATE.md`.
6. **Commit and push to GitHub** (`main`).
7. Start the next phase.

**Stop only when Adesope must do something by hand** (phases marked MANUAL, a blocked network host, a wallet signature, an account login, a secret). When you stop, give a **very simple guide**:
- what to do, as numbered clicks/steps in plain words,
- exactly what to send back (e.g. "paste the URL here"),
- what you will do after.

Also stop if a Gate 0 premise fails and no fallback in PRD §16 covers it.

## 11. Demo and recording

- Follow **PRD §22**. Tell Adesope when an act is ready to record.
- Keep the break-it lab (**PRD §18**) and Judge Mode (**PRD §23**) working at all times.
- Seeded scenario (**PRD §19**) must always give its exact result.

## 12. Reviews

Self-review each phase against PRD acceptance criteria before pushing. Adesope may ask a stronger model to review at: after Phase 1 (core), after Phase 3 (Concordium integration), before submission. These reviews do not block the build.

## 13. Git

- Commit and push after every completed phase (Adesope approved this workflow).
- Conventional messages: `feat:`, `fix:`, `docs:`, `chore:`.
- First commit after docs: `chore: import reusable parts from AgentGate (prior work)`.
- Never commit secrets. Never rewrite history.

## 14. Deadline discipline

After the internal cutoff: fixes only. After the deadline: no feature commits. Ideas → `ROADMAP.md`.

## 15. Definition of done

Project checklist: **PRD §30**. A phase is done when its PRD §27 acceptance passes, `npm run verify` passes, `PROJECT_STATE.md` is updated, and the commit is pushed.
