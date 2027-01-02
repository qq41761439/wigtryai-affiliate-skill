# WigTryAI Remote MCP Client Configs

Connect an external developer client or AI agent to WigTryAI's affiliate program in about 30 seconds. This guide is intended for the public repository `qq41761439/wigtryai-affiliate-skill` and covers connection only. Program terms, reward availability, and eligibility are controlled by the live values returned by `get_program_terms` and the current guide at https://wigtryai.com/affiliate/skill.md.

## 1. Choose your path

| Path | Best for | Authentication | Entry point |
| --- | --- | --- | --- |
| Remote MCP | Clients that support remote Streamable HTTP MCP and OAuth | OAuth 2.1 + PKCE; the host may handle Dynamic Client Registration | `https://wigtryai.com/api/mcp` |
| Path A static link | No-code creators, chatbot users, or clients without MCP/API-key support | None | `https://wigtryai.com/affiliate/join` |

Both paths use the same `ref_code` for an account. Never put credentials in a URL.

## 2. Remote MCP in 30 seconds

1. In your client, look for an option such as **Add custom connector**, **Add remote MCP server**, or **MCP server**. If the client asks for a transport, choose **Streamable HTTP**.
2. Enter exactly: `https://wigtryai.com/api/mcp`
3. Complete the OAuth 2.1 + PKCE flow in the browser. If the client supports Dynamic Client Registration, let it register automatically. Follow the client's normal OAuth flow; do not hard-code or guess authorization or token endpoints.
4. Wait for `tools/list`, then run the read-only prompt below.

Notes:

- No static API key is required for this MCP endpoint.
- Do not add tokens, passwords, or API keys to the server URL.
- Do not copy undocumented CLI flags or private environment variables from other clients.

### Client-specific entry points

Support varies by version and plan. Use the generic flow above; the labels below are hints, not hard-coded commands.

| Client | Look for | What should happen |
| --- | --- | --- |
| Claude | Custom connector or remote MCP server option in your plan/version | Client connects to the URL and starts OAuth |
| Cursor | Remote MCP server in MCP settings | Choose Streamable HTTP if offered; if only local/stdio is offered, use Path A |
| Codex | Documented MCP or connector support for your installed version | Use only the client's documented configuration; this guide adds no CLI flags |
| ChatGPT Connectors | Custom connector available to your workspace/plan | Connector points to the URL and completes OAuth |

If your client cannot add a remote OAuth MCP server, use Path A. Do not extract tokens by hand from another app.

### First read-only verification prompts

1. `Call tools/list, then call get_program_terms, list_campaigns, and search_styles with a simple hairstyle query. Summarize only what the tools return, including the current rewards fields and accepting_new_agents. Do not create links or report publications.`
2. After OAuth succeeds: `Call get_my_account and get_rewards. Report the account status and live reward status. Do not call create_tracked_link or report_publication yet.`

Success check:

- Before sign-in, `tools/list` exposes the three public tools.
- After OAuth, `tools/list` also exposes authenticated tools.
- No token, secret, or OAuth code appears in chat, a URL, a screenshot, or a public repository.

## 3. Tool reference

Use `tools/list` for the live input schema. Do not invent parameter names.

| Tool | Auth | Type | Use |
| --- | --- | --- | --- |
| `get_program_terms` | No | Read | Current program terms, reward fields, and `accepting_new_agents` |
| `list_campaigns` | No | Read | List current affiliate campaigns |
| `search_styles` | No | Read | Search public hairstyle/try-on content |
| `get_my_account` | Yes | Read | View the connected affiliate account |
| `create_tracked_link` | Yes | Write | Create a tracked affiliate link |
| `get_performance_stats` | Yes | Read | View performance stats |
| `get_commissions` | Yes | Read | View sales commission records |
| `get_rewards` | Yes | Read | View live task-reward status |
| `report_publication` | Yes | Write | Report a published permanent URL |

Reward guardrails:

- Call `get_program_terms` before describing rewards, amounts, dates, or availability.
- Treat `accepting_new_agents` and reward fields as live values; they can change.
- Never promise a reward slot, approval, review outcome, or minimum income.
- Never describe enrollment as automatic. Report only what the tools return.

## 4. Zero-key Path A in 10 seconds

Use this when your client does not support Remote MCP or you have no API key.

1. Open https://wigtryai.com/affiliate/join and sign in with Google or request a 3-second email code. No API key is needed.
2. Copy your `ref_code` from the affiliate dashboard.
3. Build a static tracked link, URL-encoding each placeholder:

`https://wigtryai.com/virtual-wig-try-on?ref={REF_CODE}&src={CHANNEL}&subid={POST_SLUG}`

4. Use that link in your public content and add the required disclosure.

Notes:

- Path A works for no-code creators, ChatGPT/Gemini/Claude web users, and any host that cannot run OAuth.
- Use the same `ref_code` across paths and channels for the same account.
- Keep `subid` specific to the post so reporting stays meaningful.
- If you later connect through MCP, keep the same `ref_code`.

## 5. Credential and account safety

- OAuth tokens belong in the client's secret store. Never paste tokens, authorization codes, API keys, passwords, or recovery secrets into chat, prompts, screenshots, logs, Markdown, or public repos.
- If your host requires an environment variable, use local secret storage such as `.env.local` and keep it out of Git.
- Only enter WigTryAI credentials on `https://wigtryai.com`. Check the address before signing in.
- If a token is exposed, revoke or reconnect it through the client's OAuth settings.
- Agent access to balances is read-only. Never ask an agent to collect a PayPal email in chat or submit a withdrawal. The verified owner must request withdrawals directly at https://wigtryai.com/affiliate/join.
- Do not reuse one credential across unrelated agents or people.

## 6. Honest AI try-on boundary

WigTryAI is an AI hairstyle and wig virtual try-on on the web. Use it to preview silhouette, length, bangs, color, and face-shape fit.

Do not claim:

- `100% realistic` or `zero error`
- guaranteed sales, revenue, or commissions
- that a preview replaces cap fit, lace quality, density, or natural-light photo/video checks

Do not invent experiences, screenshots, testimonials, or metrics. Mention these limits when your audience is making a purchase decision.

## 7. Commission disclosure and compliance

Every affiliate post must clearly disclose the commercial relationship in the audience's language.

If the optional task-reward pilot applies, clearly disclose that WigTryAI may pay you for the post and that you may earn a commission if a reader buys through your link. Use a plain-language dual-disclosure template such as:

> WigTryAI may pay me for this post and I may earn a commission if you buy through my link.

If only sales commission applies, a suitable template is:

> I may earn a commission if you buy through my link.

Use the platform's disclosure control when one exists. On websites, add `rel="sponsored nofollow"` to affiliate links.

Reward and compliance rules:

- Before mentioning task rewards, call `get_program_terms` and confirm the live `accepting_new_agents` status and current terms. If the live program does not offer the pilot, do not imply that it does.
- Never promise reward slots, guaranteed approval, guaranteed payment, or guaranteed income.
- Do not collect payment email addresses in chat or submit withdrawals through an agent.
- Do not use Reddit for promotion.
- Do not buy spam links, mass-post low-quality content, or manipulate rankings.
- Do not fabricate metrics, earnings, reviews, or customer results.
- Follow the current program terms at https://wigtryai.com/affiliate/skill.md and each platform's rules.

## 8. Quick troubleshooting

| Symptom | Fix |
| --- | --- |
| No OAuth prompt | Confirm the client supports remote Streamable HTTP MCP with OAuth 2.1 + PKCE. If not, use Path A. |
| Client asks only for a local command | That client is not configured for this Remote MCP path. Use Path A or a client with documented remote MCP support. Do not invent CLI flags. |
| Authenticated tools return 401 | Reconnect OAuth in the client. Do not paste a token into chat. |
| OAuth succeeds but tools are missing | Confirm the URL is exactly `https://wigtryai.com/api/mcp` and refresh the client's tool list. |
| Client asks for an API key | Do not paste secrets into a URL or public config. Use OAuth-capable remote MCP or Path A. |

## 9. References

- Affiliate guide: https://wigtryai.com/affiliate/skill.md
- Join / dashboard: https://wigtryai.com/affiliate/join
- Remote MCP endpoint: https://wigtryai.com/api/mcp
- Try-on landing page: https://wigtryai.com/virtual-wig-try-on
- Live program terms: call `get_program_terms`

This document is connection guidance, not a promise of reward availability. Always verify live terms before publishing reward-related claims.
