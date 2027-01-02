/**
 * WigTryAI edge quickstart.
 *
 * Read-only example for Node.js 22+, Deno, Bun, and Cloudflare Workers.
 * Uses only standard Web APIs: fetch, URL, AbortSignal.timeout, Response.
 * No Node-specific modules, API keys, or write operations.
 */

const ORIGIN = 'https://wigtryai.com';
const REQUEST_TIMEOUT_MS = 10_000;
const ENDPOINTS = Object.freeze({
  program: '/api/v1/affiliate/program',
  blogCampaigns: '/api/v1/affiliate/campaigns?channel=blog',
  styles: '/api/v1/styles?q=bob&limit=3',
});

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function asRecord(value) {
  return isRecord(value) ? value : {};
}

function asString(value) {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function pickString(record, keys) {
  for (const key of keys) {
    const value = asString(record[key]);
    if (value) return value;
  }
  return null;
}

function pickBoolean(record, keys) {
  for (const key of keys) {
    if (typeof record[key] === 'boolean') return record[key];
  }
  return null;
}

function scalarSnapshot(value, depth = 0, maxDepth = 3) {
  if (
    value === null ||
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
  ) {
    return value;
  }
  if (Array.isArray(value)) {
    return value.slice(0, 12).map((item) => scalarSnapshot(item, depth + 1, maxDepth));
  }
  if (!isRecord(value) || depth >= maxDepth) {
    return {};
  }
  const output = {};
  for (const key of Object.keys(value).sort()) {
    if (/secret|token|password|authorization/i.test(key)) continue;
    const entry = value[key];
    if (
      entry === null ||
      typeof entry === 'string' ||
      typeof entry === 'number' ||
      typeof entry === 'boolean'
    ) {
      output[key] = entry;
    } else if (depth + 1 < maxDepth) {
      output[key] = scalarSnapshot(entry, depth + 1, maxDepth);
    }
  }
  return output;
}

async function getJson(path) {
  const url = new URL(path, ORIGIN);
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    const text = await response.text();
    let data = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = null;
      }
    }
    const fetchedAt = new Date().toISOString();
    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        fetchedAt,
        url: url.href,
        data: null,
        error: `HTTP ${response.status} ${response.statusText}`.trim(),
      };
    }
    if (data === null) {
      return {
        ok: false,
        status: response.status,
        fetchedAt,
        url: url.href,
        data: null,
        error: 'Response was not valid JSON.',
      };
    }
    return {
      ok: true,
      status: response.status,
      fetchedAt,
      url: url.href,
      data,
      error: null,
    };
  } catch (error) {
    const name =
      error !== null && typeof error === 'object' && 'name' in error ? error.name : '';
    return {
      ok: false,
      status: null,
      fetchedAt: new Date().toISOString(),
      url: url.href,
      data: null,
      error:
        name === 'TimeoutError'
          ? `Timed out after ${REQUEST_TIMEOUT_MS} ms.`
          : 'Network or fetch error.',
    };
  }
}

function buildTermsSnapshot(result) {
  if (!result.ok) {
    return {
      source: result.url,
      fetchedAt: result.fetchedAt,
      httpStatus: result.status,
      available: false,
      acceptingNewAgents: null,
      snapshot: null,
      note: 'Live terms were not available. Re-fetch /api/v1/affiliate/program before mentioning task rewards.',
      error: result.error,
    };
  }
  const root = asRecord(result.data);
  const dataLayer = asRecord(root.data);
  const programCandidate =
    (isRecord(dataLayer.program) ? dataLayer.program : null) ??
    (isRecord(root.program) ? root.program : null) ??
    (isRecord(root.data) ? root.data : root);
  const programLayer = asRecord(programCandidate);
  const rewards = asRecord(
    programLayer.rewards ?? (isRecord(root.data) ? root.data.rewards : null) ?? root.rewards,
  );
  const acceptingNewAgents =
    pickBoolean(rewards, ['accepting_new_agents', 'acceptingNewAgents']) ??
    pickBoolean(programLayer, ['accepting_new_agents', 'acceptingNewAgents']) ??
    pickBoolean(root, ['accepting_new_agents', 'acceptingNewAgents']) ??
    pickBoolean(dataLayer, ['accepting_new_agents', 'acceptingNewAgents']);
  return {
    source: result.url,
    fetchedAt: result.fetchedAt,
    httpStatus: result.status,
    available: true,
    acceptingNewAgents,
    snapshot: scalarSnapshot(root, 0, 3),
    note: 'Snapshot only. Re-fetch /api/v1/affiliate/program before publishing. No task-reward slot, approval, payment, or income is promised or reserved.',
  };
}

function extractList(payload, preferredKeys) {
  if (Array.isArray(payload)) return payload;
  const root = asRecord(payload);
  for (const key of preferredKeys) {
    if (Array.isArray(root[key])) return root[key];
  }
  for (const containerKey of ['data', 'result', 'payload', 'response']) {
    const container = root[containerKey];
    if (Array.isArray(container)) return container;
    if (isRecord(container)) {
      for (const key of preferredKeys) {
        if (Array.isArray(container[key])) return container[key];
      }
    }
  }
  return [];
}

function summarizeCampaign(campaign, index) {
  const item = asRecord(campaign);
  return {
    index,
    id: pickString(item, ['id', 'campaign_id', 'campaignId']),
    slug: pickString(item, ['slug', 'post_slug', 'key', 'handle']),
    title: pickString(item, ['title', 'name', 'campaign_name', 'label', 'headline']),
    channel: pickString(item, ['channel', 'channel_id', 'channelId', 'type']),
    status: pickString(item, ['status', 'state']),
    summary: pickString(item, ['summary', 'description', 'angle', 'brief']),
  };
}

function summarizeStyle(style, index) {
  const item = asRecord(style);
  const tags = Array.isArray(item.tags)
    ? item.tags.filter((tag) => typeof tag === 'string' && tag.trim()).slice(0, 8)
    : [];
  return {
    index,
    id: pickString(item, ['id', 'style_id', 'styleId', 'slug']),
    name: pickString(item, ['name', 'title', 'style_name', 'label']),
    slug: pickString(item, ['slug', 'handle']),
    category: pickString(item, ['category', 'type']),
    tags,
    description: pickString(item, ['description', 'summary']),
  };
}

function buildCampaignsSummary(result) {
  if (!result.ok) {
    return {
      source: result.url,
      fetchedAt: result.fetchedAt,
      available: false,
      count: 0,
      items: [],
      error: result.error,
    };
  }
  const items = extractList(result.data, ['campaigns', 'items', 'results']).map(summarizeCampaign);
  return {
    source: result.url,
    fetchedAt: result.fetchedAt,
    available: true,
    count: items.length,
    items,
  };
}

function buildStylesSummary(result) {
  if (!result.ok) {
    return {
      source: result.url,
      fetchedAt: result.fetchedAt,
      available: false,
      count: 0,
      items: [],
      error: result.error,
    };
  }
  const items = extractList(result.data, ['styles', 'items', 'results']).map(summarizeStyle);
  return {
    source: result.url,
    fetchedAt: result.fetchedAt,
    available: true,
    query: { q: 'bob', limit: 3 },
    count: items.length,
    items,
  };
}

function buildDraft(styles, campaigns) {
  const sampleStyle = styles.items.find((item) => item.name)?.name ?? 'a classic bob';
  const sourceCampaignTitle = campaigns.items.find((item) => item.title)?.title ?? null;
  const body = [
    'A bob is less about one cut and more about where the length lands, how the fringe frames the face, and how the overall shape reads in proportion.',
    '',
    `Before booking a salon appointment or buying a wig, it helps to preview the silhouette. WigTryAI runs in the browser and lets you compare options such as ${sampleStyle} without installing an app.`,
    '',
    'The try-on is a visual reference for outline, length, bangs, color, and face-shape matching. It cannot replace checking cap fit, lace texture, hair density, or a natural-light video before a purchase.',
    '',
    'Preview the look here: [link]',
    '',
    'Disclosure: If you buy through the link in this post, I may earn a commission from WigTryAI at no extra cost to you.',
  ].join('\n');
  return {
    title: 'How to preview a bob hairstyle before committing',
    format: 'blog-post-draft',
    sourceCampaignTitle,
    linkPlaceholder: '[link]',
    body,
    notes: [
      'Replace [link] with your own tracked WigTryAI link after checking the live program terms and your eligibility.',
      'If this post is part of a rewarded publishing task, replace the disclosure with the dual disclosure in disclosures.rewardedTask.',
      'Do not promise task-reward slots, approval, payment, traffic, or income.',
    ],
  };
}

export async function runQuickstart() {
  const [programResult, campaignsResult, stylesResult] = await Promise.all([
    getJson(ENDPOINTS.program),
    getJson(ENDPOINTS.blogCampaigns),
    getJson(ENDPOINTS.styles),
  ]);
  const termsSnapshot = buildTermsSnapshot(programResult);
  const campaigns = buildCampaignsSummary(campaignsResult);
  const styles = buildStylesSummary(stylesResult);
  const draft = buildDraft(styles, campaigns);
  const errors = [
    ['program', programResult],
    ['blogCampaigns', campaignsResult],
    ['styles', stylesResult],
  ].flatMap(([name, result]) =>
    result.ok
      ? []
      : [
          {
            name,
            url: result.url,
            status: result.status,
            message: result.error,
          },
        ],
  );
  return {
    ok: errors.length === 0,
    generatedAt: new Date().toISOString(),
    origin: ORIGIN,
    endpoints: Object.values(ENDPOINTS).map((path) => new URL(path, ORIGIN).href),
    termsSnapshot,
    campaigns,
    styles,
    draft,
    runtime: {
      webStandardApisOnly: true,
      nodeSpecificImports: [],
      globals: ['fetch', 'URL', 'AbortSignal.timeout', 'Response'],
    },
    disclosures: {
      commission: 'If you buy through the link in this post, I may earn a commission from WigTryAI at no extra cost to you.',
      rewardedTask: 'WigTryAI may pay me for this post and I may earn a commission if you buy through my link.',
      usage: 'Use the commission disclosure on every affiliate post. If the post is part of a rewarded publishing task, use the rewardedTask wording. Replace [link] only with your own tracked link after checking eligibility and live program terms.',
    },
    boundaries: [
      'AI try-on is a visual reference for silhouette, length, bangs, color, and face-shape matching. It cannot replace checking cap fit, lace texture, hair density, or a natural-light video.',
      'The program snapshot is public information, not a reservation. Never promise or imply task-reward slot availability, approval, payment, traffic, or income.',
      'Do not use Reddit for promotion. Publish only where affiliate links and disclosures are allowed.',
      'This example is read-only: it does not register an account, create tracked links, or submit a publication.',
    ],
    compliance: {
      readOnly: true,
      apiKeyRequired: false,
      writeOperations: 0,
      postsPublished: 0,
      redditUsed: false,
      rewardSlotPromise: false,
    },
    errors,
  };
}

function jsonResponse(payload, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(payload, null, 2), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      ...extraHeaders,
    },
  });
}

const worker = {
  async fetch(request) {
    if (request.method.toUpperCase() !== 'GET') {
      return jsonResponse(
        { ok: false, error: 'Method Not Allowed. This read-only example only accepts GET.' },
        405,
        { allow: 'GET' },
      );
    }
    const summary = await runQuickstart();
    return jsonResponse(summary, summary.ok ? 200 : 502);
  },
};

export default worker;

function isCliEntry() {
  if (typeof Deno !== 'undefined') return Boolean(import.meta.main);
  if (typeof Bun !== 'undefined') return Boolean(import.meta.main);
  if (typeof WebSocketPair !== 'undefined') return false;
  if (typeof window !== 'undefined') return false;
  return import.meta.main !== false;
}

if (isCliEntry()) {
  runQuickstart().then(
    (summary) => {
      console.log(JSON.stringify(summary, null, 2));
      if (!summary.ok) {
        throw new Error('One or more public GET requests failed. Inspect errors in the JSON summary.');
      }
    },
    (error) => {
      console.error(error instanceof Error ? error.message : String(error));
      throw error;
    },
  );
}
