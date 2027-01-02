# WigTryAI Link Builder

A zero-dependency Node.js 22+ CLI that turns a WigTryAI affiliate `ref_code`, a destination, a channel `src`, and a `subid` into:

1. a standard attribution URL;
2. a ready-to-paste HTML anchor with `rel="sponsored nofollow"`; and
3. the matching commission disclosure plus an honest AI try-on boundary note.

Everything is validated locally. The tool makes no network requests, reads no credentials, and refuses Reddit.

## Files

- `examples/link-builder/README.md`
- `examples/link-builder/build-link.mjs`

## Requirements

- Node.js 22 or newer.
- No `npm install`, no dependencies, no API key.

## Usage

```bash
node examples/link-builder/build-link.mjs --ref c_demo123 --target wig --src devto_main --subid post_launch_2027_01
```

Machine-readable output:

```bash
node examples/link-builder/build-link.mjs --ref c_demo123 --target seller --src newsletter_main --subid jan_seller_issue --json
```

### Options

| Option | Required | Rule |
| --- | --- | --- |
| `--ref` | Yes | Affiliate `ref_code`; must match `^[A-Za-z0-9_-]{1,64}$`. |
| `--target` | Yes | `wig`, `hairstyle`, `seller`, `join`, or a clean `https://wigtryai.com/...` URL. |
| `--src` | Yes | Channel label; must match `^[a-z0-9_-]{1,32}$`. Values containing `reddit` are refused. |
| `--subid` | Yes | Post or placement slug; must match `^[a-zA-Z0-9_-]{1,64}$`. |
| `--json` | No | Print one JSON object instead of the labeled text blocks. |
| `--help`, `-h` | No | Print usage. |

Both `--flag value` and `--flag=value` are accepted. Unknown options, duplicate options, missing values, and missing required options exit with code 1.

### Target shortcuts

| `--target` | Destination |
| --- | --- |
| `wig` | `https://wigtryai.com/virtual-wig-try-on` |
| `hairstyle` | `https://wigtryai.com/virtual-hairstyle-try-on` |
| `seller` | `https://wigtryai.com/for-wig-sellers` |
| `join` | `https://wigtryai.com/affiliate/join` |

A custom target must be a clean `https://wigtryai.com/...` URL. The host must be exactly `wigtryai.com`; non-HTTPS URLs, lookalike domains, subdomains, credentials, custom ports, query strings, and fragments are rejected. The tool adds attribution parameters itself.

## Output contract

The default output has four labeled blocks:

```text
ATTRIBUTION URL
<standard URL with ref, src, subid, and UTM parameters>

HTML ANCHOR
<a href="..." rel="sponsored nofollow">...</a>

COMMISSION DISCLOSURE
Disclosure: ...

AI TRY-ON BOUNDARY
AI try-on previews ...
```

The attribution URL contains:

- `ref`: your affiliate `ref_code`;
- `src`: the validated channel label;
- `subid`: the validated post or placement slug;
- `utm_source=src`, `utm_medium=affiliate`, `utm_campaign=subid`.

The HTML anchor uses double quotes around attributes, HTML-escapes the `href` (so `&` becomes `&amp;`), and always includes `rel="sponsored nofollow"`. Paste it as HTML, not as plain text.

## Commission disclosures

The builder selects the disclosure from the destination type:

- Consumer (`wig`, `hairstyle`, or a custom page that is not seller/join): `Disclosure: I may earn a commission if you purchase a WigTryAI consumer plan through my link.`
- Seller (`seller` or a `/for-wig-sellers...` path): `Disclosure: I may earn a commission if you subscribe to a paid WigTryAI seller plan through my link.`
- Affiliate join (`join` or an `/affiliate/join...` path): `Disclosure: I participate in the WigTryAI affiliate program and may earn a commission from qualifying purchases made through my links.`

Place the disclosure clearly near the link or in the post disclosure block. For seller targets, the AI boundary also states: `It is not a guarantee of sales or conversion.`

## JSON output

`--json` returns one object with these fields:

| Field | Meaning |
| --- | --- |
| `ok` | Always `true` on success. |
| `ref`, `src`, `subid` | Validated inputs. |
| `target` | The original `--target` value. |
| `targetKey` | `wig`, `hairstyle`, `seller`, `join`, or `custom`. |
| `targetType` | `consumer`, `seller`, or `join`. |
| `destination` | Normalized `https://wigtryai.com/...` URL before attribution parameters. |
| `attributionUrl` | Standard attribution URL. |
| `htmlAnchor` | Escaped HTML anchor with `rel="sponsored nofollow"`. |
| `disclosure` | Target-specific commission disclosure sentence. |
| `aiTryOnBoundary` | Honest AI try-on boundary note. |

## Safety and compliance checklist

- **No Reddit.** `--src`, `--subid`, `--ref`, and custom target paths containing `reddit` (case-insensitive) are hard-rejected. Do not use Reddit for any promotion.
- **No network activity.** The script imports no HTTP client, calls no `fetch`, and performs no file writes.
- **No secrets.** Never pass API keys, cookies, tokens, or payment details to this tool.
- **Use a real `ref_code`.** The CLI validates format only; it cannot verify ownership.
- **Exact domain allowlist.** Only clean `https://wigtryai.com/...` URLs are accepted. `trywigon.com` and other domains are rejected.
- **No conflicting parameters.** Existing query strings and fragments are rejected so the tool controls the attribution query.
- **Disclose the commercial relationship.** Keep the generated commission disclosure visible and in the language of the target audience.
- **Task-reward pilot posts need a second disclosure.** This builder emits only the standard commission disclosure. Before adding reward language, check the live `GET https://wigtryai.com/api/v1/affiliate/program` (or MCP `get_program_terms`). If the post is part of the optional pilot, also disclose the potential reward and never promise a slot, approval, or guaranteed earnings.
- **Respect AI try-on limits.** The boundary note is mandatory product context: AI try-on previews silhouette, length, bangs, color, and face-shape fit; it does not replace checking cap fit, lace quality, hair density, or real-world video in natural light.

## Example

Command:

```bash
node examples/link-builder/build-link.mjs --ref c_demo123 --target wig --src devto_main --subid post_launch_2027_01
```

Expected labeled output:

```text
ATTRIBUTION URL
https://wigtryai.com/virtual-wig-try-on?ref=c_demo123&src=devto_main&subid=post_launch_2027_01&utm_source=devto_main&utm_medium=affiliate&utm_campaign=post_launch_2027_01

HTML ANCHOR
<a href="https://wigtryai.com/virtual-wig-try-on?ref=c_demo123&amp;src=devto_main&amp;subid=post_launch_2027_01&amp;utm_source=devto_main&amp;utm_medium=affiliate&amp;utm_campaign=post_launch_2027_01" rel="sponsored nofollow">Try the WigTryAI virtual wig try-on</a>

COMMISSION DISCLOSURE
Disclosure: I may earn a commission if you purchase a WigTryAI consumer plan through my link.

AI TRY-ON BOUNDARY
AI try-on previews silhouette, length, bangs, color, and face-shape fit; it does not replace checking cap fit, lace quality, hair density, or real-world video in natural light.
```

## Quick rejection checks

```bash
node examples/link-builder/build-link.mjs --ref c_demo123 --target wig --src reddit_main --subid post_1
node examples/link-builder/build-link.mjs --ref c_demo123 --target https://trywigon.com/virtual-wig-try-on --src devto_main --subid post_1
```

Both commands exit with code 1. The first is refused for Reddit; the second is refused for the domain.
