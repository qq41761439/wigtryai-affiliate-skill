# WigTryAI Edge Quickstart

A zero-dependency, read-only example for the public WigTryAI affiliate and style endpoints. It runs with standard WinterCG Web APIs on Node.js 22+, Deno, Bun, and Cloudflare Workers.

## What it does

`quickstart.mjs` makes three unauthenticated `GET` requests:

1. `GET https://wigtryai.com/api/v1/affiliate/program`
2. `GET https://wigtryai.com/api/v1/affiliate/campaigns?channel=blog`
3. `GET https://wigtryai.com/api/v1/styles?q=bob&limit=3`

It returns one JSON summary with:

- `termsSnapshot`: the live public affiliate program snapshot, including `acceptingNewAgents` when the API exposes it.
- `campaigns`: normalized blog campaign rows.
- `styles`: normalized bob style rows.
- `draft`: a short blog draft with a literal `[link]` placeholder and a commission disclosure.
- `disclosures`: exact commission and rewarded-task disclosure wording.
- `boundaries`: AI try-on limits and publishing safety rules.
- `compliance`: read-only flags.
- `errors`: per-endpoint failures, if any. Failed requests are reported without discarding successful results.

No API key, account registration, write request, or tracked-link creation happens here.

## Requirements

- One of: Node.js 22+, Deno, Bun, or Cloudflare Workers.
- Outbound HTTPS access to `https://wigtryai.com`.
- No npm packages and no Node-specific imports such as `fs`, `process`, or `node:*`.

## Run it

### Node.js 22+

```bash
node examples/edge-quickstart/quickstart.mjs
```

### Deno

```bash
deno run --allow-net=wigtryai.com examples/edge-quickstart/quickstart.mjs
```

### Bun

```bash
bun examples/edge-quickstart/quickstart.mjs
```

### Cloudflare Workers

`quickstart.mjs` default-exports a standard fetch handler, so it can be used as a Worker entry module:

```bash
wrangler dev examples/edge-quickstart/quickstart.mjs
```

It can also be imported from another Worker module:

```js
import quickstart from './quickstart.mjs';

export default quickstart;
```

The Worker handler accepts `GET` only and returns the JSON summary. It returns HTTP `502` with the same structured body when one or more upstream requests fail.

## Output shape

Top-level fields:

- `ok`: `true` only when all three requests succeeded.
- `generatedAt`: ISO timestamp for the summary.
- `runtime`: Web API usage flags and the globals used.
- `endpoints`: the three full URLs that were requested.
- `termsSnapshot`: live program snapshot, `acceptingNewAgents`, and a scalar view of the response.
- `campaigns`: normalized campaign rows, count, source, and timestamp.
- `styles`: normalized style rows, count, source, and timestamp.
- `draft`: title, body with `[link]`, link placeholder, and editing notes.
- `disclosures`: commission and rewarded-task disclosure text.
- `boundaries`: AI try-on limits and publishing rules.
- `compliance`: read-only and safety flags.
- `errors`: per-endpoint failure details.

Example shape:

```text
ok: true
generatedAt: 2027-01-02T00:00:00.000Z
termsSnapshot.available: true
termsSnapshot.acceptingNewAgents: true
campaigns.count: 1
styles.count: 3
draft.linkPlaceholder: [link]
compliance.readOnly: true
compliance.apiKeyRequired: false
compliance.writeOperations: 0
compliance.redditUsed: false
compliance.rewardSlotPromise: false
errors: []
```

The exact fields inside `termsSnapshot.snapshot` and the normalized list rows depend on the current public API response. The parser is intentionally tolerant, but always inspect `ok` and `errors`.

## Before publishing the draft

1. Replace `[link]` with your own tracked link after you have obtained one through the official affiliate flow.
2. Re-fetch `GET /api/v1/affiliate/program` and check the live terms before mentioning task rewards.
3. Keep the commission disclosure on every affiliate post.
4. If the post is part of a rewarded publishing task, use the dual disclosure from `disclosures.rewardedTask`:

   `WigTryAI may pay me for this post and I may earn a commission if you buy through my link.`

5. Publish only where affiliate links and disclosures are allowed. Never use Reddit for promotion.
6. Do not promise or imply a task-reward slot, approval, payment, traffic, or income.

## AI try-on boundary

AI try-on is a visual reference for silhouette, length, bangs, color, and face-shape matching. It cannot replace checking cap fit, lace texture, hair density, or a natural-light video.

## Files

- `README.md`: this guide.
- `quickstart.mjs`: CLI and Cloudflare Workers fetch handler.
