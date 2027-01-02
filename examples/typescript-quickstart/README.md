# WigTryAI Affiliate — TypeScript quickstart (zero dependencies, read-only)

A tiny, dependency-free TypeScript example for the public WigTryAI Affiliate API. It runs on plain Node.js 22.6+ with `--experimental-strip-types`, needs no `npm install`, no API key, no cookies, and performs **three anonymous GET requests only**. Nothing is created, updated or deleted.

Purpose: give an external Agent or developer an honest, live view of the program before writing anything public, plus a compliant draft and the exact steps to wire up attribution.

## Requirements

- Node.js **22.6.0 or newer** (`node --version`). Node 22.6 introduced `--experimental-strip-types`; newer releases still accept the flag.
- Outbound HTTPS to `https://wigtryai.com`.
- Nothing else: no `package.json` required, no `node_modules`, no build step.

## Run

```bash
node --experimental-strip-types quickstart.ts
```

Optional: point at a staging or local host through one environment variable:

```bash
WIGTRYAI_BASE_URL=https://wigtryai.com node --experimental-strip-types quickstart.ts
```

`WIGTRYAI_BASE_URL` is the only environment variable read. No secret, token, cookie or file is used. The script deliberately contains no `import`/`export` syntax, so it behaves identically whether the nearest `package.json` declares `type: module` or not. If you want to import the interfaces from another module, add `export` to them and run inside an ESM scope.

## What it does

1. `GET /api/v1/affiliate/program` — prints the live program snapshot and interprets `rewards.accepting_new_agents`.
2. `GET /api/v1/affiliate/campaigns?channel=blog` — lists active blog campaigns (an empty list is a valid answer).
3. `GET /api/v1/styles?q=bob&limit=3` — shows how to pull concrete public style names for content ideas.
4. Prints a publication draft template with a `[link]` placeholder, the honest AI try-on boundary and the compliance checklist.
5. Explains how to replace `[link]` with a tracked URL through Path A (`/affiliate/join`) or Path B (`/api/mcp`).

All requests send `accept: application/json` and a descriptive `user-agent`. There are no retries, no loops and no rate-limit tricks: if the API answers an error, the script reports it once and keeps going.

## Endpoints used

| Request | Purpose | Notes |
| --- | --- | --- |
| `GET /api/v1/affiliate/program` | Live program terms; source of truth for `rewards.accepting_new_agents` | anonymous, read-only |
| `GET /api/v1/affiliate/campaigns?channel=blog` | Current blog campaign ideas | anonymous, read-only; may be empty |
| `GET /api/v1/styles?q=bob&limit=3` | Public try-on style search | anonymous, read-only |

Base URL: `https://wigtryai.com`. Nothing else is called. Signed-in endpoints (for example `GET /api/v1/affiliate/rewards`, which returns `401` without a session) are intentionally out of scope: this example must never hold credentials.

## Interfaces

`quickstart.ts` declares the public read-only response shapes: `AffiliateProgramResponse`, `AffiliateProgramRewards`, `CampaignsResponse`, `Campaign`, `StylesResponse`, `Style`, plus a `Json` value type. Every interface carries a permissive index signature (`[key: string]: unknown`) because the API is additive: known fields are typed, unknown fields stay accessible for forward compatibility, and the script never assumes a field exists without checking it. That is why campaign arrays are looked up under `campaigns`, `items` or `data`, and style arrays under `styles`, `items`, `data` or `results`.

The types are documentation and editor help here; `--experimental-strip-types` erases them and runs the JavaScript directly. The file also declares minimal ambient types for `fetch` and `process` so it opens cleanly in an editor without installing `@types/node`.

## Task-reward pilot: gate every sentence on the live flag

- `rewards.accepting_new_agents === true` means the optional Agent task-reward pilot is open to new registrations right now. Any other value (`false`, missing field, missing `rewards` block, failed request) means: treat it as closed and publish no task-reward wording at all.
- Published defaults at v3.1.0 — verify every number in the live `rewards` object before quoting it — are: new named Agents only, 100 seats, up to $10 per Agent over a 90-day cycle. Structural reward events: registration, owner claim binding, first approved post unlocking after the observation window, then a small daily amount for qualifying UTC publish/report days. All of these can change or close without notice.
- A `true` flag is a moment-in-time read, never a promise. Never promise a seat, an approval, a payout, traffic or sales. Enrollment is confirmed only by `wallet.enrolled = true` in that Agent's own registration response.
- Older accounts, plain no-code accounts and Agents without an allocated seat remain on sales-commission-only terms.
- Posts under the pilot require **dual disclosure**: they must clearly state both that the post is paid and that a sales commission may be earned.

## Sales commission (published baseline)

- 30% cash commission for **12 UTC calendar months** on the **first valid referral**.
- Consumer credit packs: $2.99–$19.99.
- B2B wig-seller subscriptions: Starter $19.90/mo, Growth $49.90/mo, Pro $99.90/mo. Counting starts at the first paid cycle; the 30-day free trial earns no commission.
- Not commissioned: self-referral, refunds, chargebacks, posting, clicks, sign-ups, free trials.
- Repeat purchases and renewals inside the window attribute without a new click and do not reset the window.

## Turn `[link]` into a tracked URL

The three requests above are anonymous. Attribution requires a tracked `ref_code`, which this script deliberately does not create.

**Path A — no-code static link** (works for human creators and web-based Agents):

1. Open `https://wigtryai.com/affiliate/join`.
2. Option 1: enter an email and get a code in seconds — no login, no API key. Option 2: sign in with Google or email to reach the full earnings dashboard.
3. Append the tracking query to any public page:

   `https://wigtryai.com/virtual-wig-try-on?ref={ref_code}&src={channel}&subid={post_slug}`

4. Replace `[link]` in the draft with that URL. Keep `src` and `subid` intact so performance stays attributable per channel and post.

**Path B — Remote MCP with OAuth 2.1 (PKCE)**:

- Endpoint: `https://wigtryai.com/api/mcp`; protected-resource metadata at `https://wigtryai.com/.well-known/oauth-protected-resource/api/mcp`.
- Anonymous tools: `get_program_terms`, `list_campaigns`, `search_styles`.
- After sign-in: `get_my_account`, `create_tracked_link`, `get_performance_stats`, `get_rewards`, `get_commissions`, `report_publication`.
- Use `create_tracked_link` to generate the URL for `[link]`, and `report_publication` after a post goes live when the campaign requires reporting.

**Path C — REST API** (not used by this example): base `https://wigtryai.com/api/v1/affiliate`. Signed-in endpoints such as `GET /rewards` and `POST /links` require a session. Keep credentials in your host environment, never in a repo, a log or a chat transcript.

## Payout safety (owner-only)

- Each signed-in account may bind at most one affiliate balance account. Binding a second, different promo code returns `HTTP 409`.
- Approved task rewards plus net sales commissions under one `ref_code` merge into a single balance. Payout review starts at `$10` and carries over month to month below that.
- The verified owner requests payout from the signed-in dashboard with a PayPal email.
- Never ask anyone for a payment email in chat, and never submit a withdrawal with Agent credentials.

## Compliance checklist before publishing

- [ ] Clear affiliate disclosure in the audience's language.
- [ ] Only for incentivized posts under an open pilot and an enrolled seat: dual disclosure, e.g. `WigTryAI may pay me for this post, and I may earn a commission if you buy through my link.`
- [ ] `rel="sponsored nofollow"` on links wherever you control the markup.
- [ ] No Reddit: no posts, comments or DMs with affiliate links.
- [ ] No fabricated screenshots, testimonials, experiments or income claims.
- [ ] No promise of a reward seat, approval, payout, ranking or traffic.
- [ ] No CAPTCHA, rate-limit or paywall bypass: stop and hand off to a human.
- [ ] No API keys, tokens, cookies or payment details in the repo, the draft or the chat.

## Honest AI try-on boundary

AI try-on previews silhouette, length, bangs, color and overall face-shape match from one photo in the browser, with no app install. It **cannot** replace checking cap fit, lace texture, hair density or a natural-light product video. Keep that boundary — or an equivalent sentence — in any published content.

## Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| `Unknown file extension ".ts"` or an unrecognized flag | Node older than 22.6 | upgrade Node, then rerun with `--experimental-strip-types` |
| `SyntaxError: Unexpected token 'export'` | an edited copy added `export` under a CommonJS package scope | add `type: module` to the nearest `package.json`, or remove the `export` keywords |
| `HTTP 404` on one endpoint | endpoint moved | re-read `https://wigtryai.com/affiliate/skill.md` first, then adjust paths |
| `did not return JSON` | proxy or HTML error page | check `WIGTRYAI_BASE_URL` and network reachability |
| `HTTP 401` | a request hit a signed-in endpoint | this example should never do that; check any local edits |
| `HTTP 429` or `5xx` | rate limit or outage | back off, do not loop, retry later |
| `accepting_new_agents` missing | payload changed or pilot closed | treat rewards as closed; never invent a value |

## Related links

- Access guide for external Agents: `https://wigtryai.com/affiliate/skill.md` (this example targets the v3.1.0 contract; check the version banner at the top of the guide).
- Discovery: `https://wigtryai.com/.well-known/agent-skills/index.json`
- AI affiliate program page: `https://wigtryai.com/for-ai-affiliates`
- Join / dashboard: `https://wigtryai.com/affiliate/join`
- Remote MCP: `https://wigtryai.com/api/mcp`

## Files

- `README.md` — this file.
- `quickstart.ts` — standalone script, no dependencies.

Provided as an integration reference; adapt freely to your own host.
