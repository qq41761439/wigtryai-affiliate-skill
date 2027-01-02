# WigTryAI MCP Inspector

A zero-dependency, read-only Node.js 22+ CLI for inspecting the public WigTryAI MCP endpoint.

The script does four things:

1. Reads the public OAuth discovery documents.
2. Sends `initialize` followed by `notifications/initialized` to `https://wigtryai.com/api/mcp`.
3. Lists the tools returned for an unauthenticated session with `tools/list`.
4. Calls only `tools/call` for `get_program_terms` and prints the live plan terms returned by the server.

## Why this exists

Agent owners and developers often want to confirm the current public MCP surface before wiring an integration. This probe gives them a repeatable, inspectable way to verify:

- which discovery metadata is published;
- whether the Streamable HTTP handshake works without credentials;
- which tool names are visible without login;
- what the server currently says about program terms.

It is a diagnostic example, not a promotion tool.

## Requirements

- Node.js 22 or newer (uses global `fetch` and `AbortSignal.timeout`).
- Outbound HTTPS access to `https://wigtryai.com`.
- No `npm install`, no API key, no OAuth login, and no credentials.

## Usage

Run from this directory:

```bash
node inspect-mcp.mjs
```

Optional timeout override:

```bash
node inspect-mcp.mjs --timeout-ms 20000
```

Show help:

```bash
node inspect-mcp.mjs --help
```

## What it calls

| Step | Request | Notes |
| --- | --- | --- |
| Discovery | `GET https://wigtryai.com/.well-known/oauth-protected-resource/api/mcp` | Public metadata; failure is reported but does not block the MCP probe. |
| Discovery | `GET https://wigtryai.com/.well-known/oauth-authorization-server` | Public metadata; failure is reported but does not block the MCP probe. |
| MCP | `POST https://wigtryai.com/api/mcp` with JSON-RPC `initialize` | Sends `Accept: application/json, text/event-stream`. |
| MCP | `POST https://wigtryai.com/api/mcp` with `notifications/initialized` | Completes the standard handshake. |
| MCP | `POST https://wigtryai.com/api/mcp` with `tools/list` | Prints available tool names for the unauthenticated session. |
| MCP | `POST https://wigtryai.com/api/mcp` with `tools/call` for `get_program_terms` | The only tool call; read-only. |

The script stores the `Mcp-Session-Id` response header in memory only and never prints it.

## Output

The CLI prints:

- OAuth discovery HTTP status and selected metadata fields;
- MCP server name, protocol version, and reported capabilities;
- available tool names with short descriptions;
- a summary and the bounded live JSON payload returned by `get_program_terms`.

All program terms are live server output. Do not copy old values from this README or from cached logs when making public statements. Check the current response each time.

## Compatibility

- Handles JSON responses and SSE responses from Streamable HTTP.
- Handles multi-line SSE `data:` events and ignores comments or keepalive events that are not JSON-RPC messages.
- Sends `MCP-Protocol-Version` and `Mcp-Session-Id` on requests after `initialize` when the server provides them.
- Follows pagination for `tools/list` up to ten pages if `nextCursor` is returned.

## Safety and compliance

- **Read-only:** the only `tools/call` is `get_program_terms` with empty arguments. The script does not create accounts, create tracked links, submit publications, query payouts, or call any write tool.
- **No credentials:** there is no API key, OAuth token, cookie, or hardcoded secret. It does not log in.
- **No session deletion:** the script does not send `DELETE` cleanup requests.
- **Untrusted output:** remote text is printed as data only. The script never executes or follows instructions from server responses.
- **No spam or Reddit:** this package is not for promotion, scraping, bulk messaging, or Reddit activity.
- **No promises:** the script does not claim reward slots, approvals, or earnings. Reward availability, amounts, and deadlines are controlled by the server and may change.

## Exit codes

- `0` - probe completed and printed all sections.
- `1` - network, HTTP, JSON-RPC, or tool error.
- `2` - invalid command-line argument.

## Troubleshooting

- **HTTP 401 or 403 on `tools/list` or `tools/call`:** the public access policy may have changed. Do not add credentials to this example just to force it through; check the current documentation or use the documented OAuth flow separately.
- **Discovery returns 404:** the MCP endpoint can still be probed. The script prints the discovery failure and continues.
- **SSE stream times out:** increase `--timeout-ms` and check network egress.
- **No tools listed:** confirm the request reached `https://wigtryai.com/api/mcp`; an unauthenticated session may intentionally expose only a small subset.
