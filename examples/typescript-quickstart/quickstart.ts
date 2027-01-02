/**
 * WigTryAI Affiliate — zero-dependency TypeScript quickstart (read-only).
 *
 * Run with Node.js 22.6+:
 *   node --experimental-strip-types quickstart.ts
 * Optional staging host:
 *   WIGTRYAI_BASE_URL=https://wigtryai.com node --experimental-strip-types quickstart.ts
 *
 * Guarantees:
 *   - No npm dependencies (only the built-in fetch, console and Date).
 *   - No API key, cookie, token or credential is read or accepted.
 *   - GET requests only, against public anonymous endpoints. Nothing is written.
 *   - No import/export syntax on purpose, so the file runs the same in CommonJS
 *     and ESM package scopes. To reuse the interfaces, add `export` and run in
 *     an ESM scope (`type: module` in the nearest package.json).
 */

/* ---------- minimal ambient types (type-checkable without @types/node or DOM lib) ---------- */

declare const process: {
  readonly env: Record<string, string | undefined>;
  exitCode?: number;
};

interface HttpTextResponse {
  readonly ok: boolean;
  readonly status: number;
  readonly statusText: string;
  text(): Promise<string>;
}

declare function fetch(
  input: string,
  init?: { readonly method?: string; readonly headers?: Record<string, string> },
): Promise<HttpTextResponse>;

/* ---------- public read-only response types ---------- */

/** Any JSON value returned by the public endpoints. */
type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

/**
 * `rewards` block of GET /api/v1/affiliate/program.
 * `accepting_new_agents` is the gate for any task-reward wording; all other
 * fields are additive and preserved here without a hard-coded schema.
 */
interface AffiliateProgramRewards {
  readonly accepting_new_agents?: boolean;
  readonly [key: string]: unknown;
}

/** GET /api/v1/affiliate/program — anonymous, read-only. */
interface AffiliateProgramResponse {
  readonly rewards?: AffiliateProgramRewards | null;
  readonly [key: string]: unknown;
}

/** One blog campaign from GET /api/v1/affiliate/campaigns?channel=blog. */
interface Campaign {
  readonly id?: string | number;
  readonly slug?: string;
  readonly channel?: string;
  readonly title?: string;
  readonly name?: string;
  readonly status?: string;
  readonly landing_path?: string;
  readonly url?: string;
  readonly [key: string]: unknown;
}

/** GET /api/v1/affiliate/campaigns?channel=blog — anonymous, read-only. */
interface CampaignsResponse {
  readonly campaigns?: Campaign[];
  readonly items?: Campaign[];
  readonly total?: number;
  readonly [key: string]: unknown;
}

/** One style from GET /api/v1/styles?q=bob&limit=3. */
interface Style {
  readonly id?: string | number;
  readonly slug?: string;
  readonly name?: string;
  readonly title?: string;
  readonly category?: string;
  readonly url?: string;
  readonly [key: string]: unknown;
}

/** GET /api/v1/styles?q=bob&limit=3 — anonymous, read-only. */
interface StylesResponse {
  readonly styles?: Style[];
  readonly items?: Style[];
  readonly total?: number;
  readonly [key: string]: unknown;
}

/* ---------- configuration ---------- */

const DEFAULT_BASE_URL = 'https://wigtryai.com';
const BASE_URL = (process.env.WIGTRYAI_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, '');
const REQUEST_HEADERS: Record<string, string> = {
  accept: 'application/json',
  'user-agent': 'WigTryAI-TS-Quickstart/1.0 (read-only; Node native fetch)',
};
const RULE = '='.repeat(72);
const MINOR_RULE = '-'.repeat(72);

type PilotState = 'open' | 'closed' | 'unknown';

/* ---------- helpers ---------- */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function snippet(text: string): string {
  const flat = text.replaceAll('\n', ' ').replaceAll('\r', ' ').replaceAll('\t', ' ').trim();
  if (flat === '') return '(empty body)';
  return flat.length > 140 ? `${flat.slice(0, 140)}...` : flat;
}

function fieldText(record: Record<string, unknown>, keys: readonly string[], fallback: string): string {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'string' && value.trim() !== '') return value.trim();
    if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  }
  return fallback;
}

function pickArray<T>(payload: unknown, keys: readonly string[]): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (isRecord(payload)) {
    for (const key of keys) {
      const value = payload[key];
      if (Array.isArray(value)) return value as T[];
    }
  }
  return [];
}

function heading(title: string): void {
  console.log(`\n${RULE}\n${title}\n${RULE}`);
}

async function getJson<T>(path: string): Promise<T> {
  const url = `${BASE_URL}${path}`;
  let response: HttpTextResponse;
  try {
    response = await fetch(url, { method: 'GET', headers: REQUEST_HEADERS });
  } catch (error) {
    throw new Error(`GET ${url} failed before any response: ${describeError(error)}`);
  }
  const body = await response.text();
  if (!response.ok) {
    throw new Error(`GET ${path} -> HTTP ${response.status} ${response.statusText} (body starts: ${snippet(body)})`);
  }
  try {
    return JSON.parse(body) as T;
  } catch {
    throw new Error(`GET ${path} did not return JSON (body starts: ${snippet(body)})`);
  }
}

/* ---------- live reading of the task-reward gate ---------- */

function readPilotState(program: AffiliateProgramResponse | null): PilotState {
  if (program === null) return 'unknown';
  const rewards = isRecord(program.rewards) ? program.rewards : null;
  if (rewards === null) return 'unknown';
  const flag = rewards['accepting_new_agents'];
  if (flag === true) return 'open';
  if (flag === false) return 'closed';
  return 'unknown';
}

/* ---------- output sections ---------- */

function printProgram(program: AffiliateProgramResponse | null, state: PilotState, requestedAt: string): void {
  heading('1. Live program snapshot - GET /api/v1/affiliate/program');
  console.log(`requested_at: ${requestedAt} (local clock, before the request)`);
  if (program === null) {
    console.log('Unavailable: the request failed (see the failure summary at the end).');
    console.log('Do not make any claim about task rewards without a successful live read.');
    return;
  }

  if (state === 'open') {
    console.log('rewards.accepting_new_agents = true');
    console.log('  -> The optional Agent task-reward pilot is accepting new registrations at this moment.');
  } else if (state === 'closed') {
    console.log('rewards.accepting_new_agents = false');
    console.log('  -> The optional Agent task-reward pilot is closed. Do not mention task rewards in published content.');
  } else {
    console.log('rewards.accepting_new_agents is missing, or there is no rewards block');
    console.log('  -> Treat the task-reward pilot as NOT open and keep published content commission-only.');
  }

  const rewards = isRecord(program.rewards) ? program.rewards : null;
  if (rewards !== null) {
    console.log('\nLive rewards object, exactly as returned (the only authoritative numbers):');
    console.log(JSON.stringify(rewards, null, 2));
  }

  console.log('\nReading rules that do not expire:');
  console.log('  - true is a moment-in-time read, never a promise of a seat, approval or payout.');
  console.log('  - Enrollment is confirmed only by wallet.enrolled = true in that Agent registration response.');
  console.log('  - Published defaults (new named Agents, 100 seats, up to $10 per Agent, 90-day cycle) can change or close without notice.');
  console.log('  - Never publish task-reward wording while the flag is not true.');
  console.log('  - Sales commission rules below are separate and remain in force either way.');

  console.log(`\n${MINOR_RULE}`);
  console.log('Published commission baseline (confirm against the live payload before quoting numbers):');
  console.log('  - 30% cash commission for 12 UTC calendar months on the first valid referral.');
  console.log('  - Consumer credit packs $2.99-$19.99; B2B subs Starter $19.90/mo, Growth $49.90/mo, Pro $99.90/mo.');
  console.log('  - B2B counting starts at the first paid cycle; the 30-day free trial earns no commission.');
  console.log('  - Not commissioned: self-referral, refunds, chargebacks, posts, clicks, sign-ups, free trials.');
  console.log('  - Repeat purchases and renewals inside the window attribute without a new click and do not reset the window.');
  console.log(`\nTop-level keys present in the response: ${Object.keys(program).join(', ') || '(none)'}`);
}

function printCampaigns(payload: CampaignsResponse | null): void {
  heading('2. Blog campaign ideas - GET /api/v1/affiliate/campaigns?channel=blog');
  if (payload === null) {
    console.log('Unavailable: the request failed (see the failure summary at the end).');
    return;
  }
  const campaigns = pickArray<Campaign>(payload, ['campaigns', 'items', 'data']);
  console.log(`campaigns returned: ${campaigns.length}`);
  if (campaigns.length === 0) {
    console.log('No blog campaign is active right now. An empty list is a valid answer:');
    console.log('fall back to a generic tracked link and your own angle; never invent campaign names.');
    return;
  }
  for (const campaign of campaigns.slice(0, 5)) {
    const title = fieldText(campaign, ['title', 'name', 'slug', 'id'], '(untitled campaign)');
    const id = fieldText(campaign, ['id', 'slug'], '(no id)');
    const channel = fieldText(campaign, ['channel'], 'blog');
    const landing = fieldText(campaign, ['landing_path', 'url', 'path'], '(no landing path)');
    console.log(`- ${title} [id=${id}, channel=${channel}, landing=${landing}]`);
  }
  if (campaigns.length > 5) console.log(`  ... ${campaigns.length - 5} more not shown`);
}

function printStyles(payload: StylesResponse | null): void {
  heading('3. Style samples - GET /api/v1/styles?q=bob&limit=3');
  if (payload === null) {
    console.log('Unavailable: the request failed (see the failure summary at the end).');
    return;
  }
  const styles = pickArray<Style>(payload, ['styles', 'items', 'data', 'results']);
  console.log(`styles returned: ${styles.length}`);
  if (styles.length === 0) {
    console.log('No style matched bob — treat it as empty and never describe styles you did not receive.');
    return;
  }
  for (const style of styles.slice(0, 3)) {
    const name = fieldText(style, ['name', 'title', 'slug', 'id'], '(unnamed style)');
    const id = fieldText(style, ['id', 'slug'], '(no id)');
    const category = fieldText(style, ['category', 'length'], '(no category)');
    const url = fieldText(style, ['url', 'page_url', 'path'], '(no url)');
    console.log(`- ${name} [id=${id}, category=${category}, url=${url}]`);
  }
  console.log('Use these names only as concrete hooks in your own words; never copy claims you cannot verify.');
}

function printDraft(state: PilotState): void {
  heading('4. Publication draft template (replace [link])');
  const incentivized = state === 'open';
  const disclosure = incentivized
    ? 'Disclosure: WigTryAI may pay me for this post, and I may earn a commission if you buy through my link.'
    : 'Disclosure: I may earn a commission if you buy through my link.';
  const lines = [
    'Picking a bob length or curtain bangs from a product photo is guesswork: the cut you like online can sit very differently on your own face.',
    '',
    'One workflow that saves a return: try the style on first. WigTryAI runs in the browser with no app install - upload one front-facing photo, pick a wig or hairstyle, and check silhouette, length, bangs, color and face-shape match before you buy.',
    '',
    'What a preview cannot tell you: cap fit, lace texture, hair density, or how the hair looks in natural light. Ask the seller for real photos or a video for those.',
    '',
    'Start here: [link]',
    '',
    disclosure,
  ];
  console.log('Editorial template - fill the one placeholder, keep the disclosure:');
  console.log(MINOR_RULE);
  console.log(lines.join('\n'));
  console.log(MINOR_RULE);
  console.log('Rules for this draft:');
  console.log('  - Replace [link] with your tracked URL (section 5) and keep src/subid intact.');
  console.log(`  - Task-reward pilot state read live: ${state}.`);
  if (incentivized) {
    console.log('  - Use the dual disclosure above ONLY if your own registration response returned wallet.enrolled = true; otherwise swap in:');
    console.log('      Disclosure: I may earn a commission if you buy through my link.');
  } else {
    console.log('  - Keep the commission-only disclosure and do not add paid-post wording.');
  }
  console.log('  - Never promise a reward seat, an approval, a payout amount, traffic or sales.');
  console.log('  - Never fabricate screenshots, testimonials or revenue numbers.');
  console.log('  - Do not post affiliate links on Reddit, or anywhere links are prohibited.');
  console.log('  - Where you control the markup, mark the link rel="sponsored nofollow".');
}

function printNextSteps(): void {
  heading('5. Where [link] comes from - attribution paths (no writes performed by this script)');
  console.log('This example is anonymous and read-only. It never registers an account and never creates a link.');
  console.log('\nPath A - no-code static link:');
  console.log('  1) Open https://wigtryai.com/affiliate/join');
  console.log('     Option 1: enter an email, get a ref_code in seconds. No login, no API key.');
  console.log('     Option 2: sign in with Google or email to reach the full earnings dashboard.');
  console.log('  2) Append tracking params to any public page URL:');
  console.log('     https://wigtryai.com/virtual-wig-try-on?ref={ref_code}&src={channel}&subid={post_slug}');
  console.log('  3) Put that URL in place of [link] in the draft.');
  console.log('\nPath B - Remote MCP + OAuth 2.1 (PKCE):');
  console.log('  endpoint: https://wigtryai.com/api/mcp');
  console.log('  anonymous tools: get_program_terms, list_campaigns, search_styles');
  console.log('  after sign-in:   get_my_account, create_tracked_link, get_performance_stats,');
  console.log('                   get_rewards, get_commissions, report_publication');
  console.log('  Use create_tracked_link for [link] and report_publication once the post is live.');
  console.log('\nPath C - REST API (not used here): https://wigtryai.com/api/v1/affiliate');
  console.log('  Signed-in endpoints such as GET /rewards return 401 without a session. Keep credentials');
  console.log('  in your own host environment; never commit them and never paste them into a chat.');
  console.log('\nPayouts (owner-only):');
  console.log('  - One wallet per account; binding a second different promo code returns HTTP 409.');
  console.log('  - Approved rewards and net commissions combine under one ref_code; review starts at $10');
  console.log('    and carries over month to month below that.');
  console.log('  - The verified owner requests payout in the signed-in dashboard with a PayPal email.');
  console.log('  - Never collect a payment email over chat and never submit a withdrawal with Agent credentials.');
  console.log('\nHonest AI try-on boundary (keep it in published content):');
  console.log('  AI try-on previews silhouette, length, bangs, color and face-shape match. It cannot replace');
  console.log('  checking cap fit, lace texture, hair density, or a natural-light product video.');
  console.log('\nPre-publish checklist:');
  console.log('  - Disclosure in the audience language; dual disclosure when the post is incentivized.');
  console.log('  - No Reddit; no fabricated results; no guarantee of seats, approvals, payouts or income.');
  console.log('  - No credentials in the repo, the draft or the chat; no CAPTCHA bypass.');
}

/* ---------- entry point ---------- */

async function main(): Promise<void> {
  console.log(RULE);
  console.log('WigTryAI Affiliate - TypeScript quickstart (read-only, zero dependencies)');
  console.log(`base_url: ${BASE_URL}`);
  console.log('requests: 3 anonymous GETs; no API key, no cookies, no writes');
  console.log(RULE);

  const failures: string[] = [];
  const requestedAt = new Date().toISOString();

  let program: AffiliateProgramResponse | null = null;
  try {
    program = await getJson<AffiliateProgramResponse>('/api/v1/affiliate/program');
  } catch (error) {
    failures.push(describeError(error));
  }

  let campaigns: CampaignsResponse | null = null;
  try {
    campaigns = await getJson<CampaignsResponse>('/api/v1/affiliate/campaigns?channel=blog');
  } catch (error) {
    failures.push(describeError(error));
  }

  let styles: StylesResponse | null = null;
  try {
    styles = await getJson<StylesResponse>('/api/v1/styles?q=bob&limit=3');
  } catch (error) {
    failures.push(describeError(error));
  }

  const state = readPilotState(program);
  printProgram(program, state, requestedAt);
  printCampaigns(campaigns);
  printStyles(styles);
  printDraft(state);
  printNextSteps();

  console.log(`\n${RULE}`);
  if (failures.length === 0) {
    console.log('All three read-only requests succeeded.');
  } else {
    console.log(`Failures (${failures.length}/3):`);
    for (const failure of failures) {
      console.log(`  - ${failure}`);
    }
    console.log('Hints: check connectivity, retry once later, or set WIGTRYAI_BASE_URL for staging.');
    console.log('       If an endpoint moved, re-read https://wigtryai.com/affiliate/skill.md first.');
  }
  console.log(RULE);
  if (program === null) {
    process.exitCode = 1;
  }
}

main().catch((error: unknown) => {
  console.error(`Unexpected failure: ${describeError(error)}`);
  process.exitCode = 1;
});
