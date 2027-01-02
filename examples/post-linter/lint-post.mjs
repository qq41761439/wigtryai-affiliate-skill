#!/usr/bin/env node
/**
 * WigTryAI affiliate post linter (v1.0.0).
 *
 * Zero-dependency, read-only, local-only compliance checks for WigTryAI
 * affiliate post drafts. No network access, no file writes, no secrets.
 *
 * Exit codes:
 *   0 = PASS
 *   1 = FAIL (one or more compliance checks failed)
 *   2 = usage or input error
 */

import { readFileSync } from 'node:fs';

const TOOL = 'wigtryai-post-linter';
const VERSION = '1.0.0';
const VALID_CHANNELS = new Set(['bluesky', 'x', 'blog', 'pinterest']);
const BLUESKY_LIMIT = 300;
const GRAPHEME_SEGMENTER = typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter('en', { granularity: 'grapheme' })
  : null;

const HELP_TEXT = `WigTryAI affiliate post linter ${VERSION}

Usage:
  node examples/post-linter/lint-post.mjs --file <path> [--channel <channel>]

Options:
  --file, -f <path>       Draft file to check (read-only, UTF-8).
  --channel, -c <name>    Optional platform: bluesky | x | blog | pinterest.
                          When bluesky, enforces the 300-character limit.
  --help, -h              Show this help.

Exit codes:
  0  PASS
  1  FAIL (one or more compliance checks failed)
  2  Usage, input, or file-read error

Checks:
  1. Blocked domains (Reddit and trywigon lookalikes)
  2. Banned ad-bot openers and hype phrases
  3. Affiliate disclosure when a ?ref= link is present
  4. Honest AI preview boundary reminder
  5. Bluesky 300-character limit (only with --channel bluesky)
`;

const BANNED_PHRASES = [
  {
    id: 'ad-bot-selling-wigs-online',
    label: 'Selling wigs online?',
    pattern: /\bselling\s+wigs\s+online\s*[?？]/gi,
  },
  {
    id: 'ad-bot-struggling-with',
    label: 'Struggling with',
    pattern: /\bstruggling\s+with\b/gi,
  },
  {
    id: 'hype-game-changer',
    label: 'game-changer',
    pattern: /\bgame[-\s]?chang(?:er|ers|ing)\b/gi,
  },
  {
    id: 'hype-revolutionize',
    label: 'revolutionize',
    pattern: /\brevolutioni[sz](?:e|es|ed|ing)\b/gi,
  },
  {
    id: 'promise-guaranteed-income',
    label: 'guaranteed income',
    pattern: /\bguaranteed\s+(?:(?:monthly|passive|recurring)\s+)?incomes?\b/gi,
  },
  {
    id: 'promise-100-percent-accurate',
    label: '100% accurate',
    pattern: /\b100\s*(?:%|percent)\s+accurate\b/gi,
  },
];

const AI_CONTEXT_PATTERN = /\b(?:ai|try[-\s]?on|previews?|virtual|wigtryai)\b/i;
const HONESTY_CUE_PATTERN = /\b(?:not|cannot|can['’]?t|won['’]?t|don['’]?t|doesn['’]?t|isn['’]?t|aren['’]?t|never|only|verify|check|confirm|before\s+(?:buying|purchasing|ordering)|visual\s+(?:guide|reference)|reference|guide)\b/i;
const BOUNDARY_DIMENSIONS = [
  { key: 'cap fit', pattern: /\bcap(?:[-\s]+)?fit\b/i },
  { key: 'lace', pattern: /\blace\b/i },
  { key: 'density', pattern: /\bdensity\b/i },
  { key: 'daylight', pattern: /\b(?:daylight|natural\s+light(?:ing)?)\b/i },
];

const REDDIT_DOMAIN_RE = /(?:^|\.)reddit\.(?:[a-z0-9-]+\.)*[a-z]{2,}$/i;
const REDDIT_SHORT_DOMAIN_RE = /(?:^|\.)redd\.it$/i;
const TRYWIGON_LOOKALIKE_RE = /(?:^|\.)try-?wig{1,2}on\.(?:[a-z0-9-]+\.)*[a-z]{2,}$/i;

function failUsage(message) {
  const report = {
    tool: TOOL,
    version: VERSION,
    status: 'FAIL',
    error: message,
    checks: [],
  };
  console.error(JSON.stringify(report, null, 2));
  process.exit(2);
}

function parseArgs(argv) {
  const options = { file: null, channel: null, help: false };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    if (arg === '--help' || arg === '-h') {
      options.help = true;
      continue;
    }

    if (arg === '--file' || arg === '-f') {
      const value = argv[index + 1];
      if (!value || value.startsWith('--')) failUsage('Missing value for --file.');
      options.file = value;
      index += 1;
      continue;
    }

    if (arg.startsWith('--file=')) {
      const value = arg.slice('--file='.length);
      if (!value) failUsage('Missing value for --file.');
      options.file = value;
      continue;
    }

    if (arg === '--channel' || arg === '-c') {
      const value = argv[index + 1];
      if (!value || value.startsWith('--')) failUsage('Missing value for --channel.');
      options.channel = value.toLowerCase();
      index += 1;
      continue;
    }

    if (arg.startsWith('--channel=')) {
      const value = arg.slice('--channel='.length).toLowerCase();
      if (!value) failUsage('Missing value for --channel.');
      options.channel = value;
      continue;
    }

    failUsage(`Unknown argument: ${arg}`);
  }

  if (!options.help) {
    if (!options.file) failUsage('Missing required --file <path>.');
    if (options.channel !== null && !VALID_CHANNELS.has(options.channel)) {
      failUsage(
        `Invalid --channel ${options.channel}. Expected one of: ${[...VALID_CHANNELS].join(', ')}.`,
      );
    }
  }

  return options;
}

function normalizeDomainText(text) {
  return text
    .toLowerCase()
    .replace(/\[\.\]/g, '.')
    .replace(/\(\.\)/g, '.')
    .replace(/\[dot\]/g, '.')
    .replace(/\(dot\)/g, '.')
    .replace(/\s+dot\s+/gi, '.');
}

function classifyBlockedDomain(host) {
  if (REDDIT_DOMAIN_RE.test(host) || REDDIT_SHORT_DOMAIN_RE.test(host)) return 'reddit';
  if (TRYWIGON_LOOKALIKE_RE.test(host)) return 'trywigon-lookalike';
  return null;
}

function checkBlockedDomains(body) {
  const domainText = normalizeDomainText(body);
  const candidates = domainText.match(/(?:[a-z0-9-]+\.)+[a-z]{2,}/g) ?? [];
  const hits = [];
  const seen = new Set();

  for (const candidate of candidates) {
    const rule = classifyBlockedDomain(candidate);
    if (!rule) continue;
    const key = `${rule}:${candidate}`;
    if (seen.has(key)) continue;
    seen.add(key);
    hits.push({ domain: candidate, rule });
  }

  if (hits.length === 0) {
    return {
      id: 'blocked-domains',
      status: 'PASS',
      message: 'No blocked domains found.',
      details: { blockedDomains: [] },
    };
  }

  return {
    id: 'blocked-domains',
    status: 'FAIL',
    message: `Blocked domain(s) found: ${hits.map((hit) => hit.domain).join(', ')}. Reddit promotion and lookalike domains are not allowed.`,
    details: { blockedDomains: hits },
  };
}

function stripUrls(text) {
  return text
    .replace(/\bhttps?:\/\/[^\s<>']+/gi, ' ')
    .replace(/\bwww\.[^\s<>']+/gi, ' ')
    .replace(/\b(?:[a-z0-9-]+\.)+[a-z]{2,}(?:[/?#][^\s<>']*)?/gi, ' ');
}

function checkBannedPhrases(normalizedText) {
  const hits = [];
  const seen = new Set();

  for (const entry of BANNED_PHRASES) {
    for (const match of normalizedText.matchAll(entry.pattern)) {
      const text = match[0].trim();
      const key = `${entry.id}:${text.toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      hits.push({ rule: entry.id, label: entry.label, text });
    }
  }

  if (hits.length === 0) {
    return {
      id: 'banned-phrases',
      status: 'PASS',
      message: 'No banned ad-bot openers or hype phrases found.',
      details: { matches: [] },
    };
  }

  return {
    id: 'banned-phrases',
    status: 'FAIL',
    message: `Banned phrase(s) found: ${hits.map((hit) => hit.text).join(', ')}.`,
    details: { matches: hits },
  };
}

function checkDisclosure(body, normalizedText) {
  const hasRefParam = /[?&]ref=/i.test(body);
  if (!hasRefParam) {
    return {
      id: 'affiliate-disclosure',
      status: 'PASS',
      message: 'No ?ref= affiliate parameter found; disclosure check not required.',
      details: { refParameterFound: false },
    };
  }

  const disclosureMatch = normalizedText.match(/\b(?:commissions?|affiliates?)\b/i);
  if (!disclosureMatch) {
    return {
      id: 'affiliate-disclosure',
      status: 'FAIL',
      message: 'Affiliate ?ref= link found, but the body lacks a commission/affiliate disclosure keyword.',
      details: { refParameterFound: true, disclosureFound: false },
    };
  }

  return {
    id: 'affiliate-disclosure',
    status: 'PASS',
    message: 'Affiliate ?ref= link found and a disclosure keyword is present.',
    details: {
      refParameterFound: true,
      disclosureFound: true,
      keyword: disclosureMatch[0].toLowerCase(),
    },
  };
}

function checkAiBoundary(normalizedText) {
  const hasAiContext = AI_CONTEXT_PATTERN.test(normalizedText);
  const foundDimensions = BOUNDARY_DIMENSIONS
    .filter((dimension) => dimension.pattern.test(normalizedText))
    .map((dimension) => dimension.key);
  const honestyMatch = normalizedText.match(HONESTY_CUE_PATTERN);

  if (hasAiContext && foundDimensions.length > 0 && honestyMatch) {
    return {
      id: 'ai-boundary',
      status: 'PASS',
      message: 'Honest AI boundary reminder found.',
      details: {
        aiContext: true,
        dimensions: foundDimensions,
        honestyCue: honestyMatch[0].toLowerCase(),
      },
    };
  }

  const missing = [];
  if (!hasAiContext) missing.push('AI/try-on context');
  if (foundDimensions.length === 0) missing.push('one of cap fit / lace / density / daylight');
  if (!honestyMatch) missing.push('a limitation or verification cue');

  return {
    id: 'ai-boundary',
    status: 'FAIL',
    message: `Missing honest AI boundary reminder element(s): ${missing.join('; ')}.`,
    details: {
      aiContext: hasAiContext,
      dimensions: foundDimensions,
      honestyCue: honestyMatch ? honestyMatch[0].toLowerCase() : null,
    },
  };
}

function countCharacters(text) {
  if (GRAPHEME_SEGMENTER) {
    return Array.from(GRAPHEME_SEGMENTER.segment(text)).length;
  }
  return [...text].length;
}

function checkChannelLength(body, channel) {
  if (channel !== 'bluesky') {
    return {
      id: 'bluesky-length',
      status: 'PASS',
      skipped: true,
      message: 'Skipped: Bluesky 300-character check only applies when --channel bluesky.',
      details: { channel, limit: null, characters: null },
    };
  }

  const characters = countCharacters(body);
  if (characters > BLUESKY_LIMIT) {
    return {
      id: 'bluesky-length',
      status: 'FAIL',
      message: `Draft is ${characters} characters; the Bluesky limit is ${BLUESKY_LIMIT}.`,
      details: { channel, characters, limit: BLUESKY_LIMIT, counting: 'grapheme clusters' },
    };
  }

  return {
    id: 'bluesky-length',
    status: 'PASS',
    message: `Draft is ${characters} characters; within the Bluesky limit of ${BLUESKY_LIMIT}.`,
    details: { channel, characters, limit: BLUESKY_LIMIT, counting: 'grapheme clusters' },
  };
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    console.log(HELP_TEXT);
    return;
  }

  let raw;
  try {
    raw = readFileSync(options.file, 'utf8');
  } catch (error) {
    const report = {
      tool: TOOL,
      version: VERSION,
      status: 'FAIL',
      error: `Cannot read --file ${options.file}: ${error.message}`,
      checks: [],
    };
    console.error(JSON.stringify(report, null, 2));
    process.exit(2);
  }

  const body = raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trim();
  const textWithoutUrls = stripUrls(body);
  const normalizedText = textWithoutUrls.replace(/\s+/g, ' ').trim();

  const checks = [
    checkBlockedDomains(body),
    checkBannedPhrases(normalizedText),
    checkDisclosure(body, normalizedText),
    checkAiBoundary(normalizedText),
    checkChannelLength(body, options.channel),
  ];

  const failed = checks.filter((check) => check.status === 'FAIL');
  const skipped = checks.filter((check) => check.skipped === true);
  const passed = checks.filter((check) => check.status === 'PASS' && check.skipped !== true);

  const report = {
    tool: TOOL,
    version: VERSION,
    file: options.file,
    channel: options.channel,
    status: failed.length === 0 ? 'PASS' : 'FAIL',
    summary: {
      total: checks.length,
      passed: passed.length,
      failed: failed.length,
      skipped: skipped.length,
    },
    checks,
  };

  console.log(JSON.stringify(report, null, 2));
  process.exitCode = report.status === 'PASS' ? 0 : 1;
}

main();
