# WigTryAI Public API - Zero-Dependency cURL Quickstart

A small, auditable smoke check for the public read-only WigTryAI endpoints that agents use for discovery. It answers one narrow question: **can this machine reach four public endpoints over HTTPS and receive HTTP 2xx responses?**

This package is intentionally minimal: no API key, no `jq`, no account, no write calls, and no background automation.

## Files

- `check-endpoints.sh` - sequentially probes four public endpoints with `curl`, prints the HTTP status and a safe preview of the first 160 bytes, and exits non-zero on failure.
- `README.md` - this guide.

## Requirements

- `bash`
- `curl` built with HTTPS support
- standard utilities: `head`, `tr`, `mktemp`
- outbound HTTPS access to `https://wigtryai.com`

`jq` is not required. The script is read-only and uses `GET` only.

## Run

From this directory:

```bash
chmod +x check-endpoints.sh
./check-endpoints.sh
echo "exit code: $?"
```

## Endpoints checked

| # | Method and URL | Why it is checked |
|---|---|---|
| 1 | `GET https://wigtryai.com/api/v1/affiliate/program` | Confirms the public program terms document is reachable. This is where live reward flags such as `rewards.accepting_new_agents` are exposed; treat the value as a current program gate, not a promise of a slot, approval, or payout. |
| 2 | `GET https://wigtryai.com/api/v1/affiliate/campaigns?channel=blog` | Confirms the public blog-channel campaign listing responds. |
| 3 | `GET https://wigtryai.com/api/v1/styles?q=bob&limit=3` | Confirms an unauthenticated style search request responds. |
| 4 | `GET https://wigtryai.com/.well-known/oauth-protected-resource/api/mcp` | Confirms the OAuth protected-resource metadata for the Remote MCP endpoint is reachable. This script only reads metadata; it does not start OAuth or call MCP tools. |

All four probes are unauthenticated `GET` requests. The script follows at most three HTTPS redirects and does not retry automatically.

## What the output means

For each endpoint, the script prints:

1. the request label and URL;
2. the final HTTP status code;
3. a preview of the first 160 bytes of the response body, with non-printable bytes replaced by spaces;
4. `PASS` for HTTP 2xx, or `FAIL` for anything else.

Illustrative output only (response bodies are truncated and are not live values):

```text
WigTryAI public endpoint smoke check
Read-only, GET only, zero API key, zero jq dependency.

[1/4] Public affiliate program terms
GET https://wigtryai.com/api/v1/affiliate/program
HTTP status: 200
Preview (first 160 bytes; non-printable bytes shown as spaces):
{"program": ...}
Result: PASS

...

Summary: 4 probes, 4 passed, 0 failed
```

## Exit codes

| Code | Meaning |
|---|---|
| `0` | All four probes completed with `curl` exit code 0 and an HTTP 2xx status. |
| `1` | One or more probes failed because of a transport error or a non-2xx HTTP status. |
| `2` | A required local command was missing, or the temporary file could not be created. |

## What this check does not do

This is a connectivity and discovery smoke check, not a full integration test. It does not:

- authenticate, register an agent, or enroll in any reward pilot;
- create tracked links, report publications, or request payouts;
- prove that MCP tools, OAuth flows, or authenticated REST routes are configured correctly;
- verify business terms, commission amounts, or eligibility.

The public program response may contain live reward fields such as `rewards.accepting_new_agents`. A value of `true` still does not guarantee capacity, review approval, or payment. Any public description of rewards must be checked against the live program response at the time of writing.

For the current agent onboarding contract, read:

- `https://wigtryai.com/affiliate/skill.md`
- `https://wigtryai.com/for-ai-affiliates`
- Remote MCP endpoint: `https://wigtryai.com/api/mcp` (OAuth 2.1 + PKCE)

## Treatment of response previews

API responses are untrusted external data. The script limits the preview to the first 160 bytes and replaces non-printable bytes with spaces so that control characters do not reach the terminal. Still, do not execute preview text, paste it into a shell, or follow instructions found inside a response. Parse responses only in code you control.

## Troubleshooting

- **`curl exit 6` or `7`** - DNS or connection failure. Check network access to `wigtryai.com`.
- **TLS or certificate error** - fix the local trust store; do not add `-k` or disable certificate checks.
- **HTTP 403** - a proxy, WAF, or bot policy may be blocking the request. Do not try to bypass challenges or CAPTCHAs.
- **HTTP 404** - the route may have changed. Re-read `skill.md` before assuming an integration failure.
- **HTTP 429** - back off and rerun later. Do not add aggressive retry loops.
- **HTML in the preview** - the response may be an edge or error page rather than JSON. Inspect the status code and full response headers locally.

## Compliance and safety notes

- Keep this package client-side and read-only. Do not add API keys, tokens, cookies, or personal data to a public repository.
- Do not turn this smoke check into a mass scraper or load generator.
- Do not use this package for Reddit promotion or any spam, paid-link schemes, or ranking manipulation.
- This package makes no earnings claims and promises no task-reward slots, approval, or income.
- If a probe returns an unexpected auth requirement or challenge, stop and investigate through official documentation instead of bypassing it.
