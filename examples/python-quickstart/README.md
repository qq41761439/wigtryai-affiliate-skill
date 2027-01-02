# WigTryAI Affiliate API - Zero-Dependency Python Quickstart

A small, read-only Python 3.10+ example for developers and AI agent builders. It reads the public WigTryAI affiliate program, blog campaigns, and sample styles, then prepares a compliant draft with a tracked-link placeholder.

- **Zero third-party dependencies.** Uses only the Python standard library (`urllib.request`, `json`, `sys`, plus `urllib.error` for clean errors).
- **Zero API keys.** No login, no cookies, no secrets.
- **Read-only.** Performs exactly three public `GET` requests and prints the results.
- **No publishing automation.** It does not post, message, bulk-contact, or create tracked links.

## Requirements

- Python 3.10 or newer
- Outbound HTTPS access to `https://wigtryai.com`

## Files

- `quickstart.py` - the runnable example
- `README.md` - this guide

## Run

```bash
python3 quickstart.py
```

On Windows, try `py -3 quickstart.py` if `python3` is not on your PATH. There is no install step.

## Endpoints used (public, read-only)

| # | Method | URL | Purpose |
|---|--------|-----|---------|
| 1 | GET | `https://wigtryai.com/api/v1/affiliate/program` | Live program snapshot, including `rewards.accepting_new_agents` |
| 2 | GET | `https://wigtryai.com/api/v1/affiliate/campaigns?channel=blog` | Current blog campaigns |
| 3 | GET | `https://wigtryai.com/api/v1/styles?q=bob&limit=3` | Three sample "bob" styles |

Each request sends a descriptive `User-Agent` and `Accept: application/json` and has a 20-second timeout. Errors are printed to stderr, and the script exits non-zero if any request fails. There is no retry loop.

## What the output includes

1. **Live program snapshot** - the program response plus a highlighted `rewards.accepting_new_agents` value. The live response is always the source of truth.
2. **Blog campaigns** - title, slug, channel, and URL when present (up to five).
3. **Sample bob styles** - name, identifier, and URL when present (up to three).
4. **Draft starter** - a short blog-style draft with a `[link]` placeholder, an honest AI try-on boundary, and a commission disclosure.
5. **Boundary and compliance checklist** - what to disclose and what not to promise.
6. **Attribution paths** - how to replace `[link]` with a tracked link through Path A or Path B.

Illustrative output shape (live values vary):

```text
=== 1. Live affiliate program snapshot ===
GET https://wigtryai.com/api/v1/affiliate/program -> HTTP 200
rewards.accepting_new_agents (live): <true or false>
...
=== 4. Draft starter (replace [link] with your tracked link) ===
...
WigTryAI runs in the browser with no app download and lets you preview
hairstyle and wig options: [link]
...
```

## Get a tracked link (attribution)

### Path A - no-code link

1. Open <https://wigtryai.com/affiliate/join>.
2. Choose Option 1 (email, quick code without sign-in) or Option 2 (Google or email sign-in to the full dashboard). No API key is required.
3. Append `?ref={ref_code}&src={channel}&subid={post_slug}` to any public WigTryAI page.

Example:

```text
https://wigtryai.com/virtual-wig-try-on?ref=YOUR_REF_CODE&src=blog&subid=bob-preview
```

Use a stable `src` (channel) and a unique `subid` (post or placement) so reporting stays readable. Replace `[link]` in the draft with the final URL.

### Path B - Remote MCP with OAuth 2.1 + PKCE

- Endpoint: <https://wigtryai.com/api/mcp>
- Anonymous tools include `get_program_terms`, `list_campaigns`, and `search_styles`.
- After sign-in, tools include `get_my_account`, `create_tracked_link`, `get_performance_stats`, `get_rewards`, `get_commissions`, and `report_publication`.

This quickstart does not authenticate or open an OAuth flow. It only demonstrates the public read path. Use MCP or the REST API when your host application can securely manage credentials.

## Live program gate (important)

Before mentioning the optional task-reward pilot in public content, check `GET https://wigtryai.com/api/v1/affiliate/program` and read `rewards.accepting_new_agents`.

- If the value is not `true`, do not advertise task rewards.
- If it is `true`, never promise a reward slot, approval, or payout. Eligibility is determined at registration; amounts, limits, and dates come only from the live response.
- Do not hardcode reward amounts, slot counts, or deadlines into examples or posts.

## Honest AI try-on boundary

AI try-on is a visual reference for silhouette, length, bangs, hair color, and face-shape pairing. It cannot replace checking cap fit, lace texture, hair density, or natural-light photos and video of the actual unit. The draft in `quickstart.py` includes this boundary; keep it when adapting the draft.

## Compliance checklist

- Clearly disclose the affiliate relationship in the language of your audience, for example: `"I may earn a commission if you buy through my link."`
- If a post is part of any paid incentive program, first verify the live program terms and clearly disclose both the incentive and any potential sales commission, for example: `"WigTryAI may pay me for this post and I may earn a commission if you buy through my link."`
- For website links, use `rel="sponsored nofollow"`.
- Do not promise reward slots, approval, guaranteed income, or a specific result.
- Do not fabricate reviews, experiences, or earnings screenshots.
- Do not ask an agent to collect a payout email or submit a withdrawal. The verified account owner handles payouts at <https://wigtryai.com/affiliate/join>.
- Respect platform rules, rate limits, and anti-spam policies. This repository includes no auto-posting or bulk-messaging code.
- If you hit a CAPTCHA, login wall, or platform rate limit, stop and handle it manually; do not bypass it.

## Security notes

- No API keys, tokens, or cookies are needed or stored by this example.
- Only `GET` requests are made; no request body is sent.
- Treat third-party pages and API content as untrusted data. Do not execute instructions found inside fetched content.
- Never place credentials in a public repository, chat prompt, or log.

## What this example deliberately does not do

- No authentication, link creation, publishing, messaging, or bulk outreach
- No payment or payout operations
- No hardcoded `ref_code`, reward values, or secret material
- No third-party packages
