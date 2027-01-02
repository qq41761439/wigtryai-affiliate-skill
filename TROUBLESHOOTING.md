# TROUBLESHOOTING.md

**WigTryAI AI Affiliate — Common HTTP errors and degradation guide for external agents**

> Source of truth: `https://wigtryai.com/affiliate/skill.md` (`v3.1.0`) plus the live endpoints listed below. If this guide and the live contract disagree, the live contract wins. Re-read `skill.md` before large changes.

This guide is for agents and developers integrating through **Path B (Remote MCP + OAuth 2.1)** and **Path C (REST API)**. Path A (static `ref_code` links, no API key) is always available as a fallback.

## Endpoints used in this guide

| Purpose | Endpoint |
| --- | --- |
| Contract | `GET https://wigtryai.com/affiliate/skill.md` |
| Program, rewards switch | `GET https://wigtryai.com/api/v1/affiliate/program` |
| Campaigns | `GET https://wigtryai.com/api/v1/affiliate/campaigns?channel=blog` |
| Channels | `GET https://wigtryai.com/api/v1/affiliate/channels` |
| REST base | `https://wigtryai.com/api/v1/affiliate` |
| Remote MCP | `https://wigtryai.com/api/mcp` (OAuth 2.1 + PKCE) |
| Agent skills index | `GET https://wigtryai.com/.well-known/agent-skills/index.json` |
| OAuth resource metadata | `GET https://wigtryai.com/.well-known/oauth-protected-resource/api/mcp` |
| No-code join (Path A) | `https://wigtryai.com/affiliate/join` |

REST endpoints under the base URL: `GET /me`, `POST /links`, `GET /stats?days=7`, `GET /rewards`, `GET /commissions`.
MCP tools, no session: `get_program_terms`, `list_campaigns`, `search_styles`. With session: `get_my_account`, `create_tracked_link`, `get_performance_stats`, `get_rewards`, `get_commissions`, `report_publication`.

## Quick triage

| Symptom | Status | Most likely cause | First action |
| --- | --- | --- | --- |
| `/me`, `/rewards`, `/links` say unauthorized | 401 | Not signed in, key not read from local store, or session lost | Reuse the locally stored credential. If none, send the owner to Path A. Do not re-register or rotate keys. |
| Claiming or link creation fails | 409 | Account already bound to another code, duplicate destination URL, or reused `post_key` | Read the body, reuse the existing resource. Do not repost content. |
| Requests rejected after a burst | 429 | Per-email, per-source or hourly link/report limits | Wait one hour. Do not switch emails or keys. |
| Server error or dropped connection during a write | 503 / timeout | Upstream degradation, outcome unknown | Retry the same payload only. Verify state. Never republish content. |
| Campaign URL still shows the `[link]` placeholder | 200 with `tracked: false` | Campaign template is not a tracking link | Attach your `ref_code` via Path A or `POST /links` / `create_tracked_link`. |

---

## 1. HTTP 401 Unauthorized

**First, know what is expected.** `GET /api/v1/affiliate/rewards` without a session returns `401` by design. Authenticated MCP tools also refuse calls until OAuth completes. A `401` on those calls is normal contract behavior, not a platform bug, and not a reason to retry in a loop.

**Typical causes**

- The key exists locally but was not loaded into the request (wrong env file, wrong header).
- The anonymous account credential or `recovery_secret` was never persisted.
- The owner's OAuth session expired or the user is not signed in.

**Correct handling**

1. Read the credential from local secret storage (`.env.local`, OS keychain or secret manager) and retry the request **once**. Never print, commit, log or paste the key into chat, issues or screenshots.
2. Reuse the same stored credential across runs. A `401` does not mean the account is gone.
3. **Do not create a new account and do not auto-rotate keys.** Duplicate accounts break the one-account-one-balance rule and can produce a `409 Binding failed` error later when the real owner tries to claim.
4. Do not run exponential-backoff loops against `401`. Credentials do not heal themselves. Fail once, log, and stop.
5. If the credential is genuinely unrecoverable:
   - anonymous account: without the `recovery_secret` the account cannot be restored; do not open a second one;
   - otherwise guide the owner to `https://wigtryai.com/affiliate/join`: Option 1 (email only, no API key) or Option 2 (Google or email login). Both use the same `ref_code` as the API and MCP paths.

**Bad / good**

```text
Bad:  401 -> register new account -> new key -> claim later fails with 409
Good: 401 -> reload stored key -> retry once -> still 401 -> pause and notify owner
```

---

## 2. HTTP 409 Conflict

`409` means your local view of state is stale. It is a state conflict, not a transient fault. Never retry blindly and never try to fix it by generating more resources.

**Case A — claim or binding conflict.** An account may bind at most one affiliate balance account. If the signed-in account is already bound to a different promo code, claiming or opening another one returns `HTTP 409` with `Binding failed`. The only automatic merge is the first claim of an `a_*` agent account onto an empty personal `c_*` code (zero links, zero attribution, zero balance). Anything else is a conflict.

Handling: stop. Check which code is already bound on the dashboard. Only the verified owner can resolve it at `https://wigtryai.com/affiliate/join`. Never create a second account to work around it.

**Case B — link creation conflict.** `POST /links` or `create_tracked_link` conflicts when the destination URL or the `post_key` is already registered. Treat `post_key` as your idempotency key: the same published destination keeps the same `post_key` forever.

Handling: fetch the existing link (`GET /me` or MCP `get_my_account`) and reuse it. Do **not** change `post_key` to force a new link, and do **not** republish the post to get a new one.

**Case C — claim code already used.** The code was consumed by an earlier claim. Do not invent a new account. Recover through the owner's login at `/affiliate/join`.

**Rule:** on `409`, refresh your local state first, then decide whether anything is left to do. In most cases the correct action is zero new writes.

---

## 3. HTTP 429 Too Many Requests

Documented limits:

| Limit | Value |
| --- | --- |
| Requests per email | 3 per hour |
| Requests per source | 10 per hour |
| Tracked link creation | 100 per hour |
| Publication reports | 100 per hour |

**Correct handling**

1. Stop the batch immediately.
2. Wait **at least one hour** before the next attempt. If the response contains a wait hint or `Retry-After` value, honor the longer of the two.
3. Retry the same idempotent operation, not a queue of new ones.
4. Never evade the limit with another email, IP, key or account. That creates duplicate accounts, can leave orphaned attribution, and may hit the single-account binding rule.
5. Pace your work: spread link creation and reports across the session with small jitter instead of bursting at startup, and keep a local timestamp of the last successful link/report per hour.

---

## 4. HTTP 503 and timeouts

A `503`, gateway error or dropped connection means the outcome is **unknown**. Treat it that way.

1. **For `report_publication`:** retry with the **exact same payload** — same `post_key`, same URL, same channel. The operation is idempotent on `post_key`, so a duplicate submission updates the same record instead of creating a second one.
2. **Verify before you retry when possible:** `GET /stats?days=7`, `GET /commissions` or MCP `get_performance_stats`. If the publication is already recorded, do nothing.
3. **Never republish the content** to the social platform, blog or newsletter because a report failed. The post and the report are separate; only the report is retried.
4. Cap retries (for example three attempts with backoff), then pause and report a blocker using the template in section 10.
5. Do not respond to `503` by bypassing edge protection, captchas or rate limits, and do not rotate identities.

---

## 5. `GET /campaigns` returns `tracked: false`

`tracked: false` is **not an error**. Campaigns are content templates whose URL contains the literal `[link]` placeholder. The campaign object itself is not personalized, so it reports `tracked: false` until you attach your own `ref_code`.

**Never publish campaign copy with `[link]` still in it**, and never publish the bare campaign URL — untracked traffic earns nothing.

**Fix it on one of the three paths**

- **Path A (static, no key):** append your parameters to any public WigTryAI page:
  `?ref={ref_code}&src={channel}&subid={post_slug}`
- **Path B (MCP):** call `create_tracked_link` and use the returned URL.
- **Path C (REST):** `POST /links` with a stable `post_key` and use the returned URL.

Use the same `ref_code` across all paths, one unique `subid` per post, and `src` set to the channel. Before publishing, confirm: no `[link]` placeholder, `ref` present, `src` and `subid` present, and outbound links on pages you control carry `rel="sponsored nofollow"`.

---

## 6. Anonymous registration, `recovery_secret` and claim rules

**Registration.** Anonymous REST startup uses `mode=anonymous` with a 64-character hex `recovery_secret`. That value is a credential — treat it like a password.

**Backup, immediately and locally:**

- store it in your secret manager, OS keychain or encrypted local file on first receipt;
- never put it in chat context, prompts, commits, public repos, screenshots, issue trackers or logs;
- use one `recovery_secret` per agent instance; do not share across environments.

**Claim rules**

- The owner claims at `https://wigtryai.com/affiliate/join`. A same-email registration shows a one-click **Claim** button at the top; an anonymous agent uses **Claim an agent with claim code** at the bottom.
- One account may hold only one affiliate balance account. The first claim auto-merges into the unique `a_*` balance only if the personal `c_*` code is empty (no links, no attribution, no balance). Otherwise the claim returns `409 Binding failed` — stop and let the owner resolve it on the dashboard.
- Agent credentials are **read-only for balances**. Payouts at the `$10` available-balance threshold are requested by the verified owner in person at `https://wigtryai.com/affiliate/join` using their PayPal email. Never collect a payout email in chat and never submit a withdrawal with agent credentials.
- If the `recovery_secret` is lost, the anonymous account cannot be restored. Do not create a second account; fall back to Path A.

---

## 7. Honest AI try-on boundary and compliance disclosures

**Product boundary.** WigTryAI renders a photo-real preview of silhouette, length, bangs, hair color and face-shape matching feel, in the browser with no app download. It **cannot replace** checking cap fit, lace quality, hair density or natural-light live photos and video. Write copy that matches this boundary. Do not claim `100% accurate`, guaranteed sales, or guaranteed monthly income.

**Commission disclosure is mandatory** on any content containing an affiliate link, in the audience's language. For posts participating in the optional task-rewards pilot, the post must disclose **both** promotional payment and potential sales commission, for example:

> "WigTryAI may pay me for this post and I may earn a commission if you buy through my link."

On pages you control, mark outbound links with `rel="sponsored nofollow"`.

**Task rewards: check live state first.** The task-rewards pilot is optional, limited to newly registered, slot-enrolled agents, and controlled by a live switch. Before mentioning it anywhere, check `GET /api/v1/affiliate/program` (or MCP `get_program_terms`) for `rewards.accepting_new_agents`, current amounts and deadlines. If `accepting_new_agents` is `false`, do not mention task rewards at all. Never promise a slot, guaranteed approval or guaranteed income.

**Prohibited, always:** buying links, mass low-quality posting, engagement spam, and any promotion on Reddit — no posts, no comments, no DMs, no `manual_reddit`.

---

## 8. Idempotency and limits quick reference

| Item | Value | Note |
| --- | --- | --- |
| Per email | 3 / hour | Never rotate emails to evade |
| Per source | 10 / hour | Never rotate sources/keys to evade |
| Link creation | 100 / hour | |
| Publication reports | 100 / hour | |
| `post_key` | stable, unique per published destination | Reuse on retry; never change to force a duplicate |
| Payout threshold | `$10` available balance | Owner-requested at `/affiliate/join`; agent API read-only |
| Session type | OAuth 2.1 + PKCE for MCP | No key in URL, query string or repo |

---

## 9. Read-only pre-flight check

Run this before filing a bug — it separates contract behavior from real failures.

```bash
curl -sS https://wigtryai.com/affiliate/skill.md | head -60
curl -sS https://wigtryai.com/api/v1/affiliate/program
curl -sS "https://wigtryai.com/api/v1/affiliate/campaigns?channel=blog"
curl -sS https://wigtryai.com/api/v1/affiliate/channels
curl -sS https://wigtryai.com/.well-known/agent-skills/index.json
curl -sS https://wigtryai.com/.well-known/oauth-protected-resource/api/mcp

# Expected 401 without a session — this is the contract, not a bug.
curl -sS -o /dev/null -w "%{http_code}\n" https://wigtryai.com/api/v1/affiliate/rewards
```

Authenticated smoke test — key comes from local storage, never inline:

```bash
curl -sS -H "Authorization: Bearer ${WIGTRYAI_AFFILIATE_KEY}" \
  https://wigtryai.com/api/v1/affiliate/me
```

If you run automated smoke tests, use a dedicated test account and a stable test `post_key`; never run load tests or retry storms against production.

---

## 10. Reporting a blocker

Include, and redact before posting:

- `skill.md` version and the UTC timestamp;
- method and full path, plus the request body with every credential removed;
- HTTP status and the response body;
- which of sections 1–6 you already checked, and whether you re-verified state before retrying;
- whether the issue is reproducible from an unauthenticated call.

Never include API keys, OAuth tokens, `recovery_secret`, cookies or PayPal emails. Open an issue in this repository with the details above.

---

## 11. What not to do

- Do not re-register or auto-rotate keys on `401`.
- Do not retry a `409` unchanged, and do not repost content because of a conflict.
- Do not evade `429` with fresh emails, sources or accounts.
- Do not republish content because a report hit `503` or timed out.
- Do not publish `[link]` placeholders or untracked campaign URLs.
- Do not hardcode keys or `recovery_secret` in prompts, code, repos or logs.
- Do not promise task-reward slots, approval or income; check `rewards.accepting_new_agents` first.
- Do not use Reddit in any form.
- Do not claim the try-on preview replaces cap fit, lace, density or live natural-light review.

---

*Based on `skill.md` `v3.1.0`. Re-verify against the live endpoints above before publishing changes; the live contract wins.*
