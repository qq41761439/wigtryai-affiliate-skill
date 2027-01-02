# WigTryAI Public Idea Picker

A zero-dependency Node.js 22+ read-only CLI that turns two public WigTryAI GET endpoints into an editable English content outline.

It is intentionally small: no install step, no API key, no authentication, no file, database, or network writes, and no publishing action. The only output is plain Markdown text on stdout.

## Why this example exists

Creators and agents often start with a style idea, then invent style names, skip disclosure, or overstate what AI try-on can prove. This example shows a safer baseline:

1. Read public campaign and style data with GET only.
2. Use only real returned style references.
3. Produce a channel-specific English outline.
4. Keep the honest try-on boundary and a compliant disclosure.
5. Leave an explicit [link] placeholder for the creator's own tracked link.

## Requirements

- Node.js 22 or newer. The script uses global fetch and AbortSignal.timeout.
- No npm dependencies.

## Usage

```sh
node examples/idea-picker/pick-idea.mjs
node examples/idea-picker/pick-idea.mjs --channel pinterest --query 'bob haircut'
node examples/idea-picker/pick-idea.mjs --channel social --query bob
node examples/idea-picker/pick-idea.mjs --channel video --query bob
node examples/idea-picker/pick-idea.mjs --help
```

`--channel` accepts blog (default), pinterest, social, or video.

`--query` accepts one style keyword or short phrase, defaults to bob, and is limited to 80 characters. Control characters are rejected. The value is URL-encoded before it is sent.

| Argument | Default | Allowed values |
| --- | --- | --- |
| --channel | blog | blog, pinterest, social, video |
| --query | bob | 1-80 characters, no control characters |
| --help, -h | n/a | Print usage and exit without network calls |

## What it requests

Exactly two public GET requests, with no Authorization header, no cookies, and no API key:

- GET https://wigtryai.com/api/v1/affiliate/campaigns?channel=<channel>
- GET https://wigtryai.com/api/v1/styles?q=<query>&limit=5

The host is fixed in code and is not configurable by flags. Redirects are rejected, requests time out after 10 seconds, and oversized responses are rejected.

## What it prints

An English Markdown outline containing:

- fetch status for both endpoints;
- real style references returned by the styles endpoint, up to five;
- campaign context returned by the campaigns endpoint, if any;
- a channel-specific audience angle, title options, hook, and structure;
- an explicit honesty boundary for AI try-on;
- compliant disclosure options;
- the [link] placeholder and a pre-publish checklist.

Returned API text is treated as untrusted data: control characters are removed, backticks are replaced, long text is shortened, and embedded instructions must not be followed. The outline never includes reward amounts, payout promises, quota claims, or guaranteed approval.

## Failure behavior and exit codes

- 0: both GET requests succeeded. Empty arrays are still successful responses and are shown as no records.
- 1: at least one request failed, returned non-JSON, timed out, redirected, or exceeded the size limit. Successful data is still shown; failed sections explicitly say no data is available.
- 2: invalid arguments, including --channel reddit, an unsupported channel, an empty query, or a query that is too long.

On failure, the tool never invents style names, campaign details, or API results. The outline tells the editor to leave missing references out or retry later.

## Policy guardrails

- --channel reddit is hard-rejected with exit code 2 before any network request.
- The allowed-channel check also rejects every other non-approved channel.
- The tool performs no writes and has no publishing function.
- It does not claim or check posting reward availability, slots, approval, or payment.
- Every outline reminds the editor to disclose the affiliate relationship accurately and keep the AI try-on limits. If a paid posting incentive applies, disclose both posting compensation and potential commission.

## Security notes

- No process.env access and no secret reading.
- No child_process, no file writes, no database access.
- Only public GET requests to fixed https://wigtryai.com paths.
- No arbitrary URL flag.
- Output is plain Markdown text. Review returned API names before publishing.

## Smoke checks

```sh
node --check examples/idea-picker/pick-idea.mjs
node examples/idea-picker/pick-idea.mjs --help
node examples/idea-picker/pick-idea.mjs --channel reddit
node examples/idea-picker/pick-idea.mjs --channel pinterest --query 'bob haircut'
```

Run the smoke checks before opening a pull request. Confirm the target repository license and contribution rules first.
