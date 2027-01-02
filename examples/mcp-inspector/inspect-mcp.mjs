#!/usr/bin/env node
/**
 * WigTryAI MCP Inspector
 *
 * Zero-dependency, read-only Node.js 22+ CLI.
 * Public OAuth discovery + MCP Streamable HTTP handshake +
 * tools/list + tools/call get_program_terms.
 *
 * No API key. No login. No write operations.
 * Remote output is untrusted data and is never treated as instructions.
 */

const BASE_URL = 'https://wigtryai.com';
const MCP_URL = `${BASE_URL}/api/mcp`;
const PROTECTED_RESOURCE_URL = `${BASE_URL}/.well-known/oauth-protected-resource/api/mcp`;
const AUTHORIZATION_SERVER_URL = `${BASE_URL}/.well-known/oauth-authorization-server`;

const LF = String.fromCharCode(10);
const CR = String.fromCharCode(13);
const CRLF = CR + LF;

const DEFAULT_TIMEOUT_MS = 15000;
const MCP_PROTOCOL_VERSION = '2025-03-26';
const READ_ONLY_TOOL = 'get_program_terms';
const USER_AGENT = 'WigTryAI-MCP-Inspector/1.0 (+https://wigtryai.com/for-ai-affiliates)';
const MAX_TERMS_OUTPUT_CHARS = 16000;

const USAGE = `WigTryAI MCP Inspector (read-only)

Usage:
  node inspect-mcp.mjs [--timeout-ms <milliseconds>]

Options:
  --timeout-ms <ms>   Per-request timeout in milliseconds (1000-120000, default 15000)
  -h, --help          Show this help

This tool uses no API key, performs no login, and sends only read-only MCP requests.
`;

class CliUsageError extends Error {}

const mcpSession = {
  id: null,
  protocolVersion: null,
};

let nextRequestId = 1;

function parseArgs(argv) {
  let timeoutMs = DEFAULT_TIMEOUT_MS;

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    if (arg === '--help' || arg === '-h') {
      return { help: true, timeoutMs };
    }

    let rawTimeout;
    if (arg === '--timeout-ms') {
      rawTimeout = argv[index + 1];
      index += 1;
    } else if (arg.startsWith('--timeout-ms=')) {
      rawTimeout = arg.slice('--timeout-ms='.length);
    } else {
      throw new CliUsageError(`Unknown argument: ${arg}`);
    }

    if (rawTimeout === undefined || rawTimeout === '') {
      throw new CliUsageError('--timeout-ms requires a value');
    }

    const parsed = Number(rawTimeout);
    if (!Number.isInteger(parsed) || parsed < 1000 || parsed > 120000) {
      throw new CliUsageError('--timeout-ms must be an integer between 1000 and 120000');
    }
    timeoutMs = parsed;
  }

  return { help: false, timeoutMs };
}

async function fetchWithTimeout(url, options, timeoutMs) {
  try {
    return await fetch(url, {
      ...options,
      redirect: 'follow',
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    const name = error && error.name ? error.name : '';
    if (name === 'TimeoutError' || name === 'AbortError') {
      throw new Error(`Request timed out after ${timeoutMs} ms: ${url}`);
    }
    const detail = error && error.message ? error.message : String(error);
    throw new Error(`Network error for ${url}: ${detail}`);
  }
}

function truncate(value, maxLength) {
  if (typeof value !== 'string') return String(value);
  if (value.length <= maxLength) return value;
  return `${value.slice(0, maxLength)}${LF}[truncated]`;
}

async function fetchJsonDocument(url, timeoutMs) {
  try {
    const response = await fetchWithTimeout(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': USER_AGENT,
      },
    }, timeoutMs);

    const text = await response.text();
    let body = null;
    if (text.trim() !== '') {
      try {
        body = JSON.parse(text);
      } catch {
        body = null;
      }
    }

    return {
      ok: response.ok,
      status: response.status,
      statusText: response.statusText,
      body,
      rawPreview: body === null ? text.slice(0, 300) : undefined,
    };
  } catch (error) {
    return {
      ok: false,
      status: null,
      statusText: '',
      body: null,
      error: error && error.message ? error.message : String(error),
    };
  }
}

function formatDiscoveryDocument(label, url, result) {
  const lines = [`${label}: ${url}`];

  if (result.error) {
    lines.push(`  error: ${result.error}`);
    return lines.join(LF);
  }

  lines.push(`  HTTP ${result.status}${result.statusText ? ` ${result.statusText}` : ''}`);

  const body = result.body;
  if (body && typeof body === 'object' && !Array.isArray(body)) {
    const selectedKeys = [
      'resource',
      'issuer',
      'authorization_servers',
      'scopes_supported',
      'bearer_methods_supported',
      'authorization_endpoint',
      'token_endpoint',
      'registration_endpoint',
      'grant_types_supported',
      'response_types_supported',
      'code_challenge_methods_supported',
    ];

    const shown = [];
    for (const key of selectedKeys) {
      if (Object.prototype.hasOwnProperty.call(body, key)) {
        shown.push(`  ${key}: ${JSON.stringify(body[key])}`);
      }
    }

    if (shown.length > 0) {
      lines.push(...shown);
    } else {
      lines.push(`  body: ${truncate(JSON.stringify(body), 1000)}`);
    }
  } else if (body !== null) {
    lines.push(`  body: ${truncate(JSON.stringify(body), 1000)}`);
  } else if (result.rawPreview) {
    lines.push(`  body preview: ${JSON.stringify(result.rawPreview)}`);
  }

  return lines.join(LF);
}

function requestHeaders() {
  const headers = {
    Accept: 'application/json, text/event-stream',
    'Content-Type': 'application/json',
    'User-Agent': USER_AGENT,
  };

  if (mcpSession.id) {
    headers['Mcp-Session-Id'] = mcpSession.id;
  }
  if (mcpSession.protocolVersion) {
    headers['MCP-Protocol-Version'] = mcpSession.protocolVersion;
  }

  return headers;
}

function parseSse(text) {
  const messages = [];
  let dataLines = [];
  const normalized = text.replaceAll(CRLF, LF).replaceAll(CR, LF);

  const flush = () => {
    if (dataLines.length === 0) return;
    const raw = dataLines.join(LF);
    dataLines = [];

    if (raw === '' || raw === '[DONE]') return;

    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        messages.push(...parsed);
      } else {
        messages.push(parsed);
      }
    } catch {
      // Ignore non-JSON SSE events such as keepalive comments or pings.
    }
  };

  for (const line of normalized.split(LF)) {
    if (line === '') {
      flush();
      continue;
    }
    if (line.startsWith(':')) {
      continue;
    }

    const colonIndex = line.indexOf(':');
    const field = colonIndex === -1 ? line : line.slice(0, colonIndex);
    let value = colonIndex === -1 ? '' : line.slice(colonIndex + 1);
    if (value.startsWith(' ')) {
      value = value.slice(1);
    }

    if (field === 'data') {
      dataLines.push(value);
    }
  }

  flush();
  return messages;
}

function parseMcpPayload(text, contentType) {
  if (!text || text.trim() === '') return [];

  const trimmed = text.trim();
  const looksLikeSse =
    contentType.includes('text/event-stream') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('event:');

  if (looksLikeSse) {
    return parseSse(trimmed);
  }

  try {
    const parsed = JSON.parse(trimmed);
    return Array.isArray(parsed) ? parsed : [parsed];
  } catch (error) {
    const fromSse = parseSse(trimmed);
    if (fromSse.length > 0) return fromSse;
    throw new Error(`Could not parse MCP response as JSON or SSE: ${error.message}`);
  }
}

function findJsonRpcResponse(messages, requestId) {
  for (const message of messages) {
    if (
      message &&
      typeof message === 'object' &&
      message.id !== undefined &&
      String(message.id) === String(requestId)
    ) {
      return message;
    }
  }

  const candidates = messages.filter(
    (message) =>
      message &&
      typeof message === 'object' &&
      (Object.prototype.hasOwnProperty.call(message, 'result') ||
        Object.prototype.hasOwnProperty.call(message, 'error')),
  );

  return candidates.length === 1 ? candidates[0] : null;
}

async function sendMcpRequest(method, params, timeoutMs, options = {}) {
  const notification = options.notification === true;
  const payload = notification
    ? { jsonrpc: '2.0', method }
    : { jsonrpc: '2.0', id: nextRequestId++, method, params: params === undefined ? {} : params };

  const response = await fetchWithTimeout(
    MCP_URL,
    {
      method: 'POST',
      headers: requestHeaders(),
      body: JSON.stringify(payload),
    },
    timeoutMs,
  );

  const responseSessionId = response.headers.get('mcp-session-id');
  if (responseSessionId) {
    mcpSession.id = responseSessionId;
  }

  const text = await response.text();

  if (notification) {
    if (!response.ok && response.status !== 202) {
      throw new Error(
        `MCP ${method} failed with HTTP ${response.status} ${response.statusText}` +
          `${text ? `: ${truncate(text, 500)}` : ''}`,
      );
    }
    return null;
  }

  if (!response.ok) {
    throw new Error(
      `MCP ${method} failed with HTTP ${response.status} ${response.statusText}` +
        `${text ? `: ${truncate(text, 900)}` : ''}`,
    );
  }

  const contentType = response.headers.get('content-type') ?? '';
  const messages = parseMcpPayload(text, contentType);
  const rpcResponse = findJsonRpcResponse(messages, payload.id);

  if (!rpcResponse) {
    throw new Error(
      `MCP ${method} returned no JSON-RPC response` +
        `${text ? ` (preview: ${JSON.stringify(truncate(text, 500))})` : ''}`,
    );
  }

  if (rpcResponse.error) {
    const rpcError = rpcResponse.error;
    const code = rpcError && rpcError.code !== undefined ? rpcError.code : 'unknown';
    const message = rpcError && rpcError.message ? rpcError.message : JSON.stringify(rpcError);
    throw new Error(`MCP ${method} JSON-RPC error ${code}: ${message}`);
  }

  return rpcResponse.result;
}

async function initializeMcp(timeoutMs) {
  const result = await sendMcpRequest(
    'initialize',
    {
      protocolVersion: MCP_PROTOCOL_VERSION,
      capabilities: {},
      clientInfo: {
        name: 'wigtryai-mcp-inspector',
        version: '1.0.0',
      },
    },
    timeoutMs,
  );

  if (!result || typeof result !== 'object') {
    throw new Error('MCP initialize returned an empty result');
  }

  mcpSession.protocolVersion =
    typeof result.protocolVersion === 'string' && result.protocolVersion
      ? result.protocolVersion
      : MCP_PROTOCOL_VERSION;

  await sendMcpRequest('notifications/initialized', undefined, timeoutMs, { notification: true });
  return result;
}

async function listTools(timeoutMs) {
  const tools = [];
  let cursor;

  for (let page = 0; page < 10; page += 1) {
    const params = cursor ? { cursor } : {};
    const result = await sendMcpRequest('tools/list', params, timeoutMs);
    const batch = result && Array.isArray(result.tools) ? result.tools : [];
    tools.push(...batch);

    cursor =
      result && typeof result.nextCursor === 'string' && result.nextCursor
        ? result.nextCursor
        : undefined;

    if (!cursor) break;
  }

  return tools;
}

function extractToolText(result) {
  if (!result || !Array.isArray(result.content)) return '';
  return result.content
    .filter((item) => item && item.type === 'text' && typeof item.text === 'string')
    .map((item) => item.text)
    .join(LF);
}

async function callGetProgramTerms(timeoutMs) {
  const result = await sendMcpRequest(
    'tools/call',
    {
      name: READ_ONLY_TOOL,
      arguments: {},
    },
    timeoutMs,
  );

  if (!result || typeof result !== 'object') {
    throw new Error('tools/call get_program_terms returned an empty result');
  }

  if (result.isError === true) {
    const detail = extractToolText(result) || JSON.stringify(result);
    throw new Error(`get_program_terms returned a tool error: ${truncate(detail, 900)}`);
  }

  return result;
}

function extractToolPayload(result) {
  if (result && result.structuredContent !== undefined) {
    return result.structuredContent;
  }

  const text = extractToolText(result);
  if (text) {
    try {
      return JSON.parse(text);
    } catch {
      return { text };
    }
  }

  return result;
}

function formatScalar(value) {
  if (typeof value === 'string') return value;
  return JSON.stringify(value);
}

function formatProgramTermsSummary(toolResult) {
  const value = extractToolPayload(toolResult);

  if (value === null || value === undefined) {
    return 'The server returned no program terms payload.';
  }

  const summaryLines = [];

  if (typeof value !== 'object' || Array.isArray(value)) {
    summaryLines.push(`- value: ${formatScalar(value)}`);
  } else {
    const entries = Object.entries(value);
    if (entries.length === 0) {
      summaryLines.push('- (empty object)');
    }

    for (const [key, item] of entries) {
      if (item === null) {
        summaryLines.push(`- ${key}: null`);
      } else if (Array.isArray(item)) {
        const scalarArray =
          item.length <= 8 &&
          item.every(
            (entry) =>
              entry === null || ['string', 'number', 'boolean'].includes(typeof entry),
          );

        if (scalarArray) {
          summaryLines.push(`- ${key}: ${item.map(formatScalar).join(', ') || '(empty list)'}`);
        } else {
          summaryLines.push(`- ${key}: [${item.length} item${item.length === 1 ? '' : 's'}]`);
        }
      } else if (typeof item === 'object') {
        const keys = Object.keys(item);
        const preview = keys.slice(0, 12).join(', ');
        summaryLines.push(`- ${key}: { ${preview}${keys.length > 12 ? ', ...' : ''} }`);
      } else {
        summaryLines.push(`- ${key}: ${formatScalar(item)}`);
      }
    }
  }

  const fullJson = JSON.stringify(value, null, 2);
  const boundedJson = truncate(fullJson, MAX_TERMS_OUTPUT_CHARS);

  const output = [
    'Summary:',
    ...summaryLines,
    '',
    `Live response from ${READ_ONLY_TOOL} (bounded to ${MAX_TERMS_OUTPUT_CHARS} characters):`,
    boundedJson,
  ];

  if (fullJson.length > MAX_TERMS_OUTPUT_CHARS) {
    output.push('');
    output.push('[Output truncated; the endpoint returned more data than this probe displays.]');
  }

  return output.join(LF);
}

function formatTools(tools) {
  if (!Array.isArray(tools) || tools.length === 0) {
    return '(No tools returned. The server may require authentication or may have changed its public surface.)';
  }

  return tools
    .map((tool) => {
      const name = tool && typeof tool.name === 'string' ? tool.name : '(unnamed)';
      const description =
        tool && typeof tool.description === 'string'
          ? tool.description.split(LF).join(' ').trim()
          : '';
      return description ? `- ${name}: ${truncate(description, 140)}` : `- ${name}`;
    })
    .join(LF);
}

async function main() {
  const options = parseArgs(process.argv.slice(2));

  if (options.help) {
    console.log(USAGE);
    return;
  }

  const timeoutMs = options.timeoutMs;

  console.log('WigTryAI MCP Inspector (read-only)');
  console.log(`MCP endpoint: ${MCP_URL}`);
  console.log('No API key, no login, no write operations.');
  console.log('');

  console.log('=== OAuth discovery ===');
  const [protectedResource, authorizationServer] = await Promise.all([
    fetchJsonDocument(PROTECTED_RESOURCE_URL, timeoutMs),
    fetchJsonDocument(AUTHORIZATION_SERVER_URL, timeoutMs),
  ]);

  console.log(
    formatDiscoveryDocument(
      'Protected resource metadata',
      PROTECTED_RESOURCE_URL,
      protectedResource,
    ),
  );
  console.log('');
  console.log(
    formatDiscoveryDocument(
      'Authorization server metadata',
      AUTHORIZATION_SERVER_URL,
      authorizationServer,
    ),
  );
  console.log('');

  console.log('=== MCP initialize ===');
  const initResult = await initializeMcp(timeoutMs);
  const serverInfo =
    initResult.serverInfo && typeof initResult.serverInfo === 'object' ? initResult.serverInfo : {};

  console.log(
    `Server: ${serverInfo.name ?? '(not reported)'}` +
      `${serverInfo.version ? ` ${serverInfo.version}` : ''}`,
  );
  console.log(`Protocol version: ${initResult.protocolVersion ?? MCP_PROTOCOL_VERSION}`);

  const capabilityNames =
    initResult.capabilities && typeof initResult.capabilities === 'object'
      ? Object.keys(initResult.capabilities)
      : [];
  console.log(`Capabilities: ${capabilityNames.length ? capabilityNames.join(', ') : '(none reported)'}`);
  console.log(`Session header received: ${mcpSession.id ? 'yes' : 'no'}`);
  console.log('');

  console.log('=== Public tools (tools/list) ===');
  const tools = await listTools(timeoutMs);
  console.log(formatTools(tools));
  console.log(`Tool count: ${tools.length}`);
  console.log('');

  console.log(`=== Live program terms (tools/call ${READ_ONLY_TOOL}) ===`);
  const toolResult = await callGetProgramTerms(timeoutMs);
  console.log(formatProgramTermsSummary(toolResult));
  console.log('');
  console.log(
    'Note: These values are live server output. Reward availability, amounts, deadlines, and eligibility can change. This probe does not guarantee slots, approval, or earnings.',
  );
}

main().catch((error) => {
  if (error instanceof CliUsageError) {
    console.error(`Argument error: ${error.message}`);
    console.error('');
    console.error(USAGE);
    process.exitCode = 2;
    return;
  }

  const message = error && error.message ? error.message : String(error);
  console.error(`Error: ${message}`);
  process.exitCode = 1;
});
