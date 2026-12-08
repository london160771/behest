# ROADMAP — Behest

> The parking lot. Ideas outside the current PRD scope go here — never into the build.
> Nothing here gets built until it moves into `PRD.md` (§26 + §27) with Adesope's approval.

## 1. How to use this file

- **Agents:** add one row to §2 when an idea comes up mid-phase. Do not build it.
- **Adesope:** review after submission. Promote by adding to the PRD, then delete the row.

## 2. Parked ideas

| Date | Idea | Why it came up | Why parked | Value later |
|---|---|---|---|---|
| 2026-12-08 | x402 payments gated by behests | Hackathon build target | No confirmed Concordium testnet facilitator | H |
| 2026-12-08 | Per-human caps across all of an owner's agents | Ideation 2 | Dropped from scope; multi-account question unresolved | M |
| 2026-12-08 | Two-human co-sign for high-risk actions | Ideation 2 | Can't prove two signers are different people yet | M |
| 2026-12-08 | Real court-disclosure integration | Alibi feature | Legal process, not software | L |
| 2026-12-08 | Cross-chain agents (Ethereum/Solana keys via CIS-8) | Registry supports it | Native agent is enough for the demo | M |

## 3. After the hackathon / next version

**Next:**
1. MCP tool `behest_check` usable by any agent framework (if not shipped in Phase 6).
2. Agent Card publishing + `verify_agent_card` in every check.
3. Mandate templates merchants can require.

**Later:**
- x402 payments that require a valid behest.
- Owner mobile check-ins.

**Probably never:**
- An LLM inside the decision path — the check must stay deterministic.

## 4. Future story

- **Who will need this next:** services that sell to agents and need proof of authorization, not only identity.
- **Funding:** Concordium 75M CCD Grants Programme (eligible for hackathon winners).
- **Line for judges:** "Identity tells you who. Behest tells you what they actually asked for."
