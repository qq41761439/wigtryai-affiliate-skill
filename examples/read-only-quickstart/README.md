# WigTryAI Read-Only Quickstart

A zero-dependency Node.js 22+ example that fetches public, read-only WigTryAI data and prints an editable draft. It uses no API key, makes only GET requests, and does not post, message anyone, or write to WigTryAI.

Use this package to demonstrate the read-only discovery flow to developers and AI-agent builders before they create an attributed link.

## Files

- `quickstart.mjs` — the read-only demo script.
- `README.md` — setup, attribution, and publishing guardrails.

## Requirements

- Node.js 22 or newer
- Network access to `https://wigtryai.com`
- No `npm install` and no API key

## Run

```bash
node quickstart.mjs
```

The script fetches these public endpoints:

- `GET https://wigtryai.com/api/v1/affiliate/program`
- `GET https://wigtryai.com/api/v1/affiliate/campaigns?channel=blog`
- `GET https://wigtryai.com/api/v1/styles?q=bob&limit=3`

It prints a live program snapshot, a draft with a `[link]` placeholder, the AI preview boundary, and a commission disclosure. If a request fails, the script says so; do not invent the missing data.

## What the draft includes

- A plain-language idea for a bob preview post.
- A style reference or campaign cue only when the public responses return one.
- The placeholder `[link]` for your attributed URL.
- The honesty boundary for AI try-on.
- This dual disclosure: WigTryAI may pay me for this post and I may earn a commission if you buy through my link.

The output is a draft only. A human must review and publish it.

## Connect attribution

### Path A — no-code link

1. Open `https://wigtryai.com/affiliate/join`.
2. Sign in with Google or use the email code flow. No API key is required.
3. Build a tracked URL from any public WigTryAI page, for example:

```text
https://wigtryai.com/virtual-wig-try-on?ref={ref_code}&src={channel}&subid={post_slug}
```

4. Replace `[link]` in the draft with that tracked URL.

### Path B — Remote MCP

Connect to `https://wigtryai.com/api/mcp` with OAuth 2.1 and PKCE. Unauthenticated tools include `get_program_terms`, `list_campaigns`, and `search_styles`. After login, use `create_tracked_link` to create the attributed URL, then replace `[link]`. Check live program terms through `GET /api/v1/affiliate/program` or `get_program_terms` before making any reward-related claim.

Never hardcode API keys, tokens, recovery secrets, or personal credentials in this example or in a public repository.

## Before you publish

- Replace `[link]` with your own tracked URL and keep the `src` and `subid` values meaningful.
- Keep a clear commission disclosure near the link. If you were paid for the post, clearly disclose both the paid post and the potential sales commission.
- Check live program terms first. Do not promise reward eligibility, reward amounts, a slot, or review approval. The reward pilot can be off or limited.
- Do not claim the preview is exact or guaranteed. State that AI try-on helps compare silhouette, length, bangs, color, and face-shape feel, and does not replace checking cap fit, lace, density, or a real-light video.
- Use the official `WigTryAI` spelling and link only to `https://wigtryai.com`. Do not use lookalike domains.
- For web links, use `rel='sponsored nofollow'`.
- Publish manually after review. No bulk messaging, no automated outreach, no spam, and never Reddit.
- Do not use another person's private photo or invent results.

## Scope

This package is a public-data fetch demo. It does not create an account, create links, read private stats, or publish content. For MCP transport, use `https://wigtryai.com/api/mcp`. If a request is blocked by a CAPTCHA or rate limit, stop and handle it manually later. Do not bypass controls.
