#!/usr/bin/env node

/**
 * WigTryAI Link Builder - zero-dependency, compliance-first CLI.
 * Requires Node.js 22+. No network calls, no credentials, no Reddit.
 */

const TARGETS = Object.freeze({
  wig: 'https://wigtryai.com/virtual-wig-try-on',
  hairstyle: 'https://wigtryai.com/virtual-hairstyle-try-on',
  seller: 'https://wigtryai.com/for-wig-sellers',
  join: 'https://wigtryai.com/affiliate/join'
});

const REF_RE = /^[A-Za-z0-9_-]{1,64}$/;
const SRC_RE = /^[a-z0-9_-]{1,32}$/;
const SUBID_RE = /^[A-Za-z0-9_-]{1,64}$/;
const REDDIT_RE = /reddit/i;

const CONSUMER_BOUNDARY =
  'AI try-on previews silhouette, length, bangs, color, and face-shape fit; ' +
  'it does not replace checking cap fit, lace quality, hair density, or ' +
  'real-world video in natural light.';

const SELLER_BOUNDARY =
  CONSUMER_BOUNDARY + ' It is not a guarantee of sales or conversion.';

function fail(message) {
  throw new Error(message);
}

function assertNode22() {
  const major = Number.parseInt(process.versions.node.split('.')[0], 10);
  if (!Number.isInteger(major) || major < 22) {
    fail('Node.js 22+ is required; detected ' + process.versions.node + '.');
  }
}

function hasWhitespaceOrControl(value) {
  for (const ch of value) {
    const code = ch.codePointAt(0);
    if (code <= 0x1f || code === 0x7f || ch.trim().length === 0) {
      return true;
    }
  }
  return false;
}

function assertNoReddit(value, label) {
  if (REDDIT_RE.test(value)) {
    fail(label + ' must not reference Reddit: Reddit promotion is prohibited by WigTryAI policy.');
  }
}

function validateRef(ref) {
  if (typeof ref !== 'string' || !REF_RE.test(ref)) {
    fail('--ref must match ^[A-Za-z0-9_-]{1,64}$.');
  }
  assertNoReddit(ref, '--ref');
  return ref;
}

function validateSrc(src) {
  if (typeof src !== 'string' || !SRC_RE.test(src)) {
    fail('--src must match ^[a-z0-9_-]{1,32}$ (lowercase letters, digits, underscore, hyphen).');
  }
  assertNoReddit(src, '--src');
  return src;
}

function validateSubid(subid) {
  if (typeof subid !== 'string' || !SUBID_RE.test(subid)) {
    fail('--subid must match ^[a-zA-Z0-9_-]{1,64}$.');
  }
  assertNoReddit(subid, '--subid');
  return subid;
}

function safeDecode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function normalizeCustomTarget(raw) {
  if (raw.length > 2048) {
    fail('--target URL is too long (maximum 2048 characters).');
  }
  if (hasWhitespaceOrControl(raw)) {
    fail('--target must not contain whitespace or control characters.');
  }

  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    fail('--target must be wig, hairstyle, seller, join, or a clean https://wigtryai.com/... URL.');
  }

  if (parsed.protocol !== 'https:') {
    fail('--target URL must use https://.');
  }
  if (parsed.hostname !== 'wigtryai.com') {
    fail('--target URL host must be exactly wigtryai.com (no subdomains or lookalike domains).');
  }
  if (parsed.username || parsed.password) {
    fail('--target URL must not contain credentials.');
  }
  if (parsed.port) {
    fail('--target URL must not contain a custom port.');
  }
  if (parsed.search || parsed.hash) {
    fail('--target URL must not contain a query string or fragment; attribution parameters are added by this tool.');
  }

  assertNoReddit(parsed.pathname, '--target path');
  assertNoReddit(safeDecode(parsed.pathname), '--target path');

  return parsed.origin + (parsed.pathname || '/');
}

function resolveTarget(raw) {
  if (Object.hasOwn(TARGETS, raw)) {
    let targetType = 'consumer';
    if (raw === 'seller') targetType = 'seller';
    if (raw === 'join') targetType = 'join';
    return { destination: TARGETS[raw], targetType, targetKey: raw };
  }

  const destination = normalizeCustomTarget(raw);
  const pathname = new URL(destination).pathname;
  let targetType = 'consumer';
  if (pathname === '/for-wig-sellers' || pathname.startsWith('/for-wig-sellers/')) {
    targetType = 'seller';
  }
  if (pathname === '/affiliate/join' || pathname.startsWith('/affiliate/join/')) {
    targetType = 'join';
  }
  return { destination, targetType, targetKey: 'custom' };
}

function buildAttributionUrl(destination, ref, src, subid) {
  const url = new URL(destination);
  url.searchParams.set('ref', ref);
  url.searchParams.set('src', src);
  url.searchParams.set('subid', subid);
  url.searchParams.set('utm_source', src);
  url.searchParams.set('utm_medium', 'affiliate');
  url.searchParams.set('utm_campaign', subid);
  return url.toString();
}

function anchorLabel(targetKey, targetType, destination) {
  if (targetKey === 'wig') return 'Try the WigTryAI virtual wig try-on';
  if (targetKey === 'hairstyle') return 'Try the WigTryAI virtual hairstyle try-on';
  if (targetType === 'seller') return 'Explore WigTryAI for wig sellers';
  if (targetType === 'join') return 'Join the WigTryAI affiliate program';

  const pathname = new URL(destination).pathname.toLowerCase();
  if (pathname.includes('wig')) return 'Try the WigTryAI virtual wig try-on';
  if (pathname.includes('hairstyle')) return 'Try the WigTryAI virtual hairstyle try-on';
  return 'Open WigTryAI';
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function buildAnchor(attributionUrl, label) {
  const href = escapeHtml(attributionUrl);
  return `<a href="${href}" rel="sponsored nofollow">${escapeHtml(label)}</a>`;
}

function buildDisclosure(targetType) {
  if (targetType === 'seller') {
    return 'Disclosure: I may earn a commission if you subscribe to a paid WigTryAI seller plan through my link.';
  }
  if (targetType === 'join') {
    return 'Disclosure: I participate in the WigTryAI affiliate program and may earn a commission from qualifying purchases made through my links.';
  }
  return 'Disclosure: I may earn a commission if you purchase a WigTryAI consumer plan through my link.';
}

function buildBoundary(targetType) {
  return targetType === 'seller' ? SELLER_BOUNDARY : CONSUMER_BOUNDARY;
}

function helpText() {
  return `WigTryAI Link Builder (Node.js 22+)

Usage:
  node examples/link-builder/build-link.mjs --ref <ref_code> --target <target> --src <channel> --subid <post_slug> [--json]

Required:
  --ref      Affiliate ref_code (^[A-Za-z0-9_-]{1,64}$)
  --target   wig | hairstyle | seller | join | https://wigtryai.com/...
  --src      Channel label (^[a-z0-9_-]{1,32}$); Reddit is refused
  --subid    Post or placement slug (^[a-zA-Z0-9_-]{1,64}$)

Optional:
  --json     Print one JSON object instead of labeled text blocks
  --help     Show this help

Output:
  1. standard attribution URL
  2. HTML anchor with rel="sponsored nofollow"
  3. commission disclosure and honest AI try-on boundary

No network calls, no secrets, no Reddit. Invalid input exits with code 1.`;
}

function parseArgs(argv) {
  if (argv.includes('--help') || argv.includes('-h')) {
    return { help: true };
  }

  const options = { json: false };
  const valueFlags = new Map([
    ['--ref', 'ref'],
    ['--target', 'target'],
    ['--src', 'src'],
    ['--subid', 'subid']
  ]);

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];

    if (arg === '--json') {
      if (options.json) {
        fail('Duplicate --json option.');
      }
      options.json = true;
      continue;
    }

    const eq = arg.indexOf('=');
    const flag = eq === -1 ? arg : arg.slice(0, eq);
    if (!valueFlags.has(flag)) {
      fail('Unknown argument: ' + arg + '. Run with --help for usage.');
    }

    const key = valueFlags.get(flag);
    if (Object.hasOwn(options, key)) {
      fail('Duplicate ' + flag + ' option.');
    }

    let value;
    if (eq !== -1) {
      value = arg.slice(eq + 1);
    } else {
      value = argv[i + 1];
      if (value === undefined || value.startsWith('--')) {
        fail('Missing value for ' + flag + '.');
      }
      i += 1;
    }

    if (value === '') {
      fail('Missing value for ' + flag + '.');
    }
    options[key] = value;
  }

  const missing = [];
  for (const [flag, key] of valueFlags.entries()) {
    if (options[key] === undefined) {
      missing.push(flag);
    }
  }
  if (missing.length > 0) {
    fail('Missing required option(s): ' + missing.join(', ') + '.');
  }
  return options;
}

function main() {
  try {
    assertNode22();
    const options = parseArgs(process.argv.slice(2));
    if (options.help) {
      console.log(helpText());
      return;
    }

    const ref = validateRef(options.ref);
    const src = validateSrc(options.src);
    const subid = validateSubid(options.subid);
    const resolved = resolveTarget(options.target);

    const attributionUrl = buildAttributionUrl(resolved.destination, ref, src, subid);
    const label = anchorLabel(resolved.targetKey, resolved.targetType, resolved.destination);
    const htmlAnchor = buildAnchor(attributionUrl, label);
    const disclosure = buildDisclosure(resolved.targetType);
    const aiTryOnBoundary = buildBoundary(resolved.targetType);

    const result = {
      ok: true,
      ref,
      target: options.target,
      targetKey: resolved.targetKey,
      targetType: resolved.targetType,
      destination: resolved.destination,
      src,
      subid,
      attributionUrl,
      htmlAnchor,
      disclosure,
      aiTryOnBoundary
    };

    if (options.json) {
      console.log(JSON.stringify(result, null, 2));
      return;
    }

    console.log('ATTRIBUTION URL');
    console.log(attributionUrl);
    console.log('');
    console.log('HTML ANCHOR');
    console.log(htmlAnchor);
    console.log('');
    console.log('COMMISSION DISCLOSURE');
    console.log(disclosure);
    console.log('');
    console.log('AI TRY-ON BOUNDARY');
    console.log(aiTryOnBoundary);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('Error: ' + message);
    console.error('Run with --help for usage.');
    process.exitCode = 1;
  }
}

main();
