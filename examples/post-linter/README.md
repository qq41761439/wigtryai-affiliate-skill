# WigTryAI Affiliate Post Linter

Zero-dependency Node.js 22+ CLI for local, read-only mechanical compliance checks on WigTryAI affiliate post drafts. It is the example package in `qq41761439/wigtryai-affiliate-skill/examples/post-linter/`.

The tool is intentionally conservative and mechanical. It catches common policy failures before a draft is queued or published, but it does not replace human judgment, live program-terms checks, or platform review.

## Safety properties

- Node 22+ only; uses `node:fs` and built-in language features.
- Reads exactly one draft file supplied via `--file`; writes no files.
- Makes zero network requests and reads no environment variables, cookies, tokens, or API keys.
- Never posts, schedules, sends, or submits anything.
- Rejects Reddit domains and WigTryAI lookalike domains.
- Stops at local checks; does not resolve or open links.

## Usage

Run from the repository root:

```bash
node examples/post-linter/lint-post.mjs --file ./draft.md
node examples/post-linter/lint-post.mjs --file ./draft.md --channel bluesky
node examples/post-linter/lint-post.mjs --file ./draft.md --channel x
node examples/post-linter/lint-post.mjs --file ./draft.md --channel blog
node examples/post-linter/lint-post.mjs --file ./draft.md --channel pinterest
node examples/post-linter/lint-post.mjs --help
```

Options:

| Option | Required | Meaning |
| --- | --- | --- |
| `--file`, `-f` | yes | Path to a UTF-8 draft file. Read only. |
| `--channel`, `-c` | no | One of `bluesky`, `x`, `blog`, `pinterest`. `bluesky` enables the 300-character check. |
| `--help`, `-h` | no | Print help and exit 0. |

`--file=...` and `--channel=...` forms are also accepted. Channel names are case-insensitive.

## Exit codes and output

- `0` — `PASS`: all applicable checks passed.
- `1` — `FAIL`: at least one compliance check failed.
- `2` — usage, input, or file-read error.

The tool prints one JSON object to stdout (errors go to stderr with the same top-level `status: FAIL` shape). Fields:

- `tool`, `version`, `file`, `channel`
- `status`: `PASS` or `FAIL`
- `summary`: `total`, `passed`, `failed`, `skipped`
- `checks`: ordered list of check objects with `id`, `status`, `message`, optional `details`, and `skipped: true` when not applicable

A skipped check is reported as `status: PASS` with `skipped: true` and is counted under `summary.skipped`, not `summary.passed`. Overall `status` is `PASS` only when `summary.failed` is `0`.

## Checks

### 1. Blocked domains (`blocked-domains`)

Fails if the draft contains a hostname matching:

- Reddit properties: any `reddit.*` host (including `reddit.com`, `old.reddit.com`, `reddit.app.link`) or `redd.it`
- Lookalike domains: `trywigon.*`, `try-wigon.*`, `trywiggon.*`, including subdomains and any TLD

Text normalization catches defanged forms such as `reddit[.]com`, `reddit(dot)com`, and `reddit dot com`. Plain and URL-embedded hosts are checked.

### 2. Banned ad-bot openers and hype (`banned-phrases`)

Case-insensitive, whitespace-collapsed matching (URLs are removed first):

- `Selling wigs online?` (including fullwidth `？`)
- `Struggling with`
- `game-changer`, `game changer`, `gamechanger`, `game-changing`, `game-changers`
- `revolutionize`, `revolutionise`, and their inflections
- `guaranteed income`, plus `guaranteed monthly/passive/recurring income(s)`
- `100% accurate` or `100 percent accurate`

### 3. Affiliate disclosure (`affiliate-disclosure`)

Triggered when the draft contains `?ref=` or `&ref=` (for example, `https://wigtryai.com/virtual-wig-try-on?ref=creator&src=blog`).

When triggered, the non-URL body text must contain `commission`/`commissions` or `affiliate`/`affiliates`. URL paths and query strings are removed before this keyword check so `/affiliate/...` in a link cannot satisfy the disclosure requirement by itself.

This is a mechanical keyword check. Creators must still write a clear, natural-language disclosure. If a post is part of an approved task-reward pilot, it must also disclose that WigTryAI may pay for the post and that the creator may earn a commission. Check live program terms before mentioning task rewards.

### 4. Honest AI boundary reminder (`ai-boundary`)

Passes only when all three elements are present in the non-URL body text:

1. AI context: `AI`, `try-on` / `try on`, `preview` / `previews`, `virtual`, or `WigTryAI`
2. At least one physical-check dimension: `cap fit` / `cap-fit` / `capfit`, `lace`, `density`, or `daylight` / `natural light`
3. A limitation or verification cue: `not`, `cannot`, `can't`, `won't`, `don't`, `doesn't`, `isn't`, `aren't`, `never`, `only`, `verify`, `check`, `confirm`, `before buying` / `before purchasing` / `before ordering`, `reference`, `guide`, or `visual guide` / `visual reference`

Example of an acceptable reminder: `AI try-on previews shape and color, not fit. Verify cap fit, lace, density, and daylight photos before buying.`

The linter does not verify that the wig is shown accurately; it only checks that the draft includes a warning about the limits of an AI preview.

### 5. Bluesky length (`bluesky-length`)

Only when `--channel bluesky` is set. The trimmed draft, including disclosures and links, must be 300 characters or fewer. Characters are counted as Unicode grapheme clusters with `Intl.Segmenter` (falling back to code points). For other channels, the check is present as `PASS` with `skipped: true`.

## Examples

### Passing draft (Bluesky)

```text
AI try-on previews hair shape and color, not fit. Check cap fit, lace, density, and daylight photos before buying. I may earn a commission through my affiliate link: https://wigtryai.com/virtual-wig-try-on?ref=demo&src=bluesky
```

```bash
node examples/post-linter/lint-post.mjs --file ./bluesky-draft.txt --channel bluesky
```

This draft passes all five checks: no blocked domains, no banned phrases, a `?ref=` link with a commission/affiliate disclosure, an honest AI boundary reminder, and 300 characters or fewer.

### Failing draft

```text
Selling wigs online? Try our game-changer AI. Post it on reddit.com/r/wigs. 100% accurate, guaranteed income.
```

Expected result: `FAIL` (exit 1) because the draft contains a blocked domain, banned opener/hype phrases, and no honest AI boundary reminder. The disclosure check passes vacuously because there is no `?ref=` parameter.

## Scope and limitations

- Mechanical checks only: no semantic judgment, no legal review, no claims verification, and no live link resolution.
- Does not replace `GET /api/v1/affiliate/program` or MCP `get_program_terms` for live commission/reward terms.
- Does not permit Reddit promotion. Never use any Reddit surface for outreach or promotion.
- Public repository: `qq41761439/wigtryai-affiliate-skill`
- Official domain: `https://wigtryai.com` (never `trywigon.com` or other lookalikes)
