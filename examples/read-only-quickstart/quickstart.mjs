#!/usr/bin/env node
// WigTryAI read-only quickstart for Node.js 22 or newer.
// Built-in fetch only. No API key. No writes. No auto-publishing.
// Public GET endpoints:
// - https://wigtryai.com/api/v1/affiliate/program
// - https://wigtryai.com/api/v1/affiliate/campaigns?channel=blog
// - https://wigtryai.com/api/v1/styles?q=bob&limit=3

const ENDPOINTS = {
  program: 'https://wigtryai.com/api/v1/affiliate/program',
  campaigns: 'https://wigtryai.com/api/v1/affiliate/campaigns?channel=blog',
  styles: 'https://wigtryai.com/api/v1/styles?q=bob&limit=3',
};

const NL = String.fromCharCode(10);

const DISCLOSURE = 'WigTryAI may pay me for this post and I may earn a commission if you buy through my link.';
const AI_BOUNDARY = 'AI try-on is a visual reference for silhouette, length, bangs, color, and face-shape feel. It does not replace checking cap fit, lace, density, or a real-light video.';

async function getJson(url) {
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      'User-Agent': 'WigTryAI-ReadOnly-Quickstart/1.0',
    },
  });
  const body = await response.text();
  if (!response.ok) {
    throw new Error('GET ' + url + ' failed with HTTP ' + response.status + ': ' + body.slice(0, 200));
  }
  try {
    return JSON.parse(body);
  } catch {
    throw new Error('GET ' + url + ' did not return valid JSON.');
  }
}

function asArray(value, candidateKeys) {
  if (Array.isArray(value)) return value;
  if (!value || typeof value !== 'object') return [];
  for (const key of candidateKeys) {
    if (Array.isArray(value[key])) return value[key];
  }
  if (value.data && typeof value.data === 'object') {
    for (const key of candidateKeys) {
      if (Array.isArray(value.data[key])) return value.data[key];
    }
  }
  return [];
}

function firstText(object, keys, fallback = '') {
  if (!object || typeof object !== 'object') return fallback;
  for (const key of keys) {
    const value = object[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return fallback;
}

function programSnapshot(program) {
  if (!program || typeof program !== 'object') {
    return 'Program terms: unavailable. Do not invent terms or rewards.';
  }
  const rewards = program.rewards;
  const accepting = rewards && typeof rewards.accepting_new_agents === 'boolean'
    ? rewards.accepting_new_agents
    : null;
  const acceptanceLine = accepting === null
    ? 'New-agent reward acceptance flag: not exposed in this response.'
    : 'New-agent reward acceptance flag: ' + accepting + '.';
  return [
    'Program terms fetched live. Re-check them before writing any reward-related claim.',
    acceptanceLine,
    'Do not promise a slot, a reward amount, or review approval.',
  ].join(NL);
}

function pickCampaign(campaignResponse) {
  const campaigns = asArray(campaignResponse, ['campaigns', 'items', 'data']);
  return campaigns.find((item) => firstText(item, ['channel'], '') === 'blog') || campaigns[0] || null;
}

function pickStyle(styleResponse) {
  const styles = asArray(styleResponse, ['styles', 'results', 'items', 'data']);
  return styles[0] || null;
}

function buildDraft(campaign, style) {
  const styleName = firstText(style, ['name', 'title', 'label', 'slug']);
  const styleSlug = firstText(style, ['slug', 'id']);
  const campaignTitle = firstText(campaign, ['title', 'name', 'headline']);
  const campaignAngle = firstText(campaign, ['brief', 'summary', 'description', 'cta', 'angle']);

  const lines = [
    'DRAFT — edit before publishing. Replace [link] with your tracked link.',
    '',
    'Title idea: A quick bob preview before you commit to a wig or hairstyle',
    '',
    'If you are comparing bob lengths, bangs, or colors, start with a visual check instead of guessing from product photos. WigTryAI lets you preview a hairstyle from a photo in the browser, without downloading an app.',
    '',
  ];

  if (styleName) {
    lines.push('Catalog reference from the public style search: ' + styleName + (styleSlug ? ' (' + styleSlug + ')' : '') + '.');
  } else {
    lines.push('Catalog reference: no style name was returned. Add your own accurate example if needed.');
  }

  if (campaignTitle) {
    lines.push('Editorial cue from the public blog campaign feed: ' + campaignTitle + '.');
  } else {
    lines.push('Editorial cue: no campaign title was returned. Keep the angle generic and accurate.');
  }

  if (campaignAngle) {
    lines.push('Campaign note: ' + campaignAngle);
  }

  lines.push(
    '',
    'Try the preview: [link]',
    '',
    AI_BOUNDARY,
    '',
    DISCLOSURE,
  );

  return lines.join(NL);
}

async function main() {
  console.log('Fetching public read-only WigTryAI data...');
  console.log('');

  const [programResult, campaignResult, styleResult] = await Promise.allSettled([
    getJson(ENDPOINTS.program),
    getJson(ENDPOINTS.campaigns),
    getJson(ENDPOINTS.styles),
  ]);

  const program = programResult.status === 'fulfilled' ? programResult.value : null;
  const campaignResponse = campaignResult.status === 'fulfilled' ? campaignResult.value : null;
  const styleResponse = styleResult.status === 'fulfilled' ? styleResult.value : null;

  console.log(programSnapshot(program));
  if (programResult.status === 'rejected') {
    console.log('Program fetch warning: ' + programResult.reason.message);
  }
  if (campaignResult.status === 'rejected') {
    console.log('Campaign fetch warning: ' + campaignResult.reason.message);
  }
  if (styleResult.status === 'rejected') {
    console.log('Style fetch warning: ' + styleResult.reason.message);
  }

  console.log('');
  console.log('If any fetch failed, do not invent missing data; fix connectivity and rerun.');
  console.log('');

  const campaign = pickCampaign(campaignResponse);
  const style = pickStyle(styleResponse);

  console.log(buildDraft(campaign, style));
  console.log('');
  console.log('Next steps:');
  console.log('1. Create a tracked link at https://wigtryai.com/affiliate/join (Path A), or via https://wigtryai.com/api/mcp after OAuth (Path B).');
  console.log('2. Replace [link] with that tracked URL.');
  console.log('3. Review claims and disclosure, then publish manually. No bulk sending and no Reddit.');
}

main().catch((error) => {
  console.error('Quickstart failed: ' + error.message);
  process.exitCode = 1;
});
