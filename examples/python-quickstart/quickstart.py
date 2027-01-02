#!/usr/bin/env python3
"""WigTryAI Affiliate API - zero-dependency read-only quickstart.

Requirements: Python 3.10+ standard library only.
Authentication: none. No API key, no cookies, no writes.

Public GET requests:
  1. https://wigtryai.com/api/v1/affiliate/program
  2. https://wigtryai.com/api/v1/affiliate/campaigns?channel=blog
  3. https://wigtryai.com/api/v1/styles?q=bob&limit=3

The script prints a live program snapshot, blog campaigns, three bob styles,
a draft with a [link] placeholder, the honest AI try-on boundary, a compliance
disclosure, and two attribution paths (Path A and Path B).

It never authenticates, creates links, or publishes content.
"""

import json
import sys
import urllib.error
import urllib.request

BASE_HOST = "https://wigtryai.com"
PROGRAM_URL = BASE_HOST + "/api/v1/affiliate/program"
CAMPAIGNS_URL = BASE_HOST + "/api/v1/affiliate/campaigns?channel=blog"
STYLES_URL = BASE_HOST + "/api/v1/styles?q=bob&limit=3"

USER_AGENT = "WigTryAI-Affiliate-Quickstart/1.0 (Python stdlib; read-only)"
TIMEOUT_SECONDS = 20
MAX_PRINT_CHARS = 12000


def request_json(url):
    """Perform one public GET request and return (status_code, parsed_json)."""
    request = urllib.request.Request(
        url,
        headers={
            "Accept": "application/json",
            "User-Agent": USER_AGENT,
        },
        method="GET",
    )
    with urllib.request.urlopen(request, timeout=TIMEOUT_SECONDS) as response:
        status = response.status
        raw = response.read().decode("utf-8", errors="replace")
    return status, json.loads(raw)


def get_json(url):
    """Return (status, payload), or None after printing a clear error."""
    try:
        return request_json(url)
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")[:500]
        print(f"HTTP {exc.code} for {url}: {detail}", file=sys.stderr)
    except urllib.error.URLError as exc:
        print(f"Network error for {url}: {exc.reason}", file=sys.stderr)
    except TimeoutError:
        print(f"Timed out after {TIMEOUT_SECONDS}s: {url}", file=sys.stderr)
    except json.JSONDecodeError as exc:
        print(f"Response was not JSON for {url}: {exc}", file=sys.stderr)
    return None


def find_key(node, target):
    """Depth-first search for a key in nested JSON; returns (found, value)."""
    if isinstance(node, dict):
        if target in node:
            return True, node[target]
        for value in node.values():
            found, result = find_key(value, target)
            if found:
                return True, result
    elif isinstance(node, list):
        for item in node:
            found, result = find_key(item, target)
            if found:
                return True, result
    return False, None


def first_value(mapping, keys):
    if isinstance(mapping, dict):
        for key in keys:
            if key in mapping and mapping[key] is not None:
                return mapping[key]
    return None


def list_from(payload, keys):
    """Extract a list from common API envelopes."""
    if isinstance(payload, list):
        return payload
    if isinstance(payload, dict):
        for key in keys:
            value = payload.get(key)
            if isinstance(value, list):
                return value
        data = payload.get("data")
        if isinstance(data, list):
            return data
        if isinstance(data, dict):
            for key in keys:
                value = data.get(key)
                if isinstance(value, list):
                    return value
    return []


def pretty(payload):
    text = json.dumps(payload, indent=2)
    if len(text) > MAX_PRINT_CHARS:
        return text[:MAX_PRINT_CHARS] + " ... [truncated for terminal readability]"
    return text


def print_program(status, payload):
    print()
    print("=== 1. Live affiliate program snapshot ===")
    print(f"GET {PROGRAM_URL} -> HTTP {status}")

    found, accepting = find_key(payload, "accepting_new_agents")
    if found:
        print(f"rewards.accepting_new_agents (live): {json.dumps(accepting)}")
        if accepting is True:
            print("Status: the optional task-reward pilot is reported open (live).")
            print("        Eligibility is determined at registration. Never promise a slot,")
            print("        approval, or payout; read the live terms for exact amounts and dates.")
        elif accepting is False:
            print("Status: not accepting new agents for the optional task-reward pilot.")
            print("        Do not advertise task rewards while this value is false.")
        else:
            print("Status: value is not a boolean. Treat availability as unknown.")
    else:
        print("rewards.accepting_new_agents: not present in this response.")
        print("Status: unknown. Do not advertise task rewards.")

    found_rewards, rewards = find_key(payload, "rewards")
    if found_rewards:
        print()
        print("Live rewards block:")
        print(pretty(rewards))

    print()
    print("Full live program response:")
    print(pretty(payload))


def print_campaigns(status, payload):
    print()
    print("=== 2. Blog campaigns ===")
    print(f"GET {CAMPAIGNS_URL} -> HTTP {status}")
    campaigns = list_from(payload, ("campaigns", "items", "results"))
    if not campaigns:
        print("No campaigns were returned. You can still use a general tracked link.")
        print(pretty(payload))
        return
    print(f"Returned {len(campaigns)} campaign(s); showing up to 5:")
    for position, campaign in enumerate(campaigns[:5], start=1):
        if not isinstance(campaign, dict):
            print(f"  {position}. {campaign}")
            continue
        title = first_value(campaign, ("title", "name")) or "(untitled)"
        slug = first_value(campaign, ("slug", "id", "key"))
        channel = first_value(campaign, ("channel",))
        url = first_value(campaign, ("page_url", "url", "target_url", "landing_url"))
        details = [f"{position}. {title}"]
        if slug:
            details.append(f"slug={slug}")
        if channel:
            details.append(f"channel={channel}")
        if url:
            details.append(f"url={url}")
        print("  " + " | ".join(details))
        summary = first_value(campaign, ("summary", "description", "excerpt", "hook"))
        if isinstance(summary, str) and summary.strip():
            print("     " + summary.strip()[:220])


def print_styles(status, payload):
    print()
    print("=== 3. Sample bob styles (q=bob, limit=3) ===")
    print(f"GET {STYLES_URL} -> HTTP {status}")
    styles = list_from(payload, ("styles", "items", "results"))
    if not styles:
        print("No styles were returned. Check the query or the live endpoint.")
        print(pretty(payload))
        return
    print(f"Returned {len(styles)} style(s); showing up to 3:")
    for position, style in enumerate(styles[:3], start=1):
        if not isinstance(style, dict):
            print(f"  {position}. {style}")
            continue
        name = first_value(style, ("name", "title")) or "(untitled)"
        identifier = first_value(style, ("slug", "id", "style_id"))
        url = first_value(style, ("url", "page_url", "path"))
        details = [f"{position}. {name}"]
        if identifier:
            details.append(f"id={identifier}")
        if url:
            details.append(f"url={url}")
        print("  " + " | ".join(details))
        category = first_value(style, ("category", "hair_length", "length"))
        if category:
            print(f"     category/length: {category}")


def print_draft():
    print()
    print("=== 4. Draft starter (replace [link] with your tracked link) ===")
    print()
    print("Title: Trying a bob? Preview the shape before you commit")
    print()
    print("A bob looks simple written down, but length, bangs, and face framing change")
    print("the result. Before booking a cut or buying a wig, preview the look on your")
    print("own photo so your reference is concrete.")
    print()
    print("WigTryAI runs in the browser with no app download and lets you preview")
    print("hairstyle and wig options: [link]")
    print()
    print("Honest boundary: AI try-on is a visual reference for silhouette, length,")
    print("bangs, hair color, and face-shape pairing. It cannot replace checking cap")
    print("fit, lace texture, hair density, or natural-light photos and video of the")
    print("actual unit.")
    print()
    print("Disclosure: I may earn a commission if you buy through my link, at no extra")
    print("cost to you. A preview is not a guarantee of a specific result.")
    print()
    print("Tip: replace [link] with your tracked URL, for example:")
    print("  https://wigtryai.com/virtual-wig-try-on?ref=YOUR_REF_CODE&src=blog&subid=bob-preview")


def print_boundaries():
    print()
    print("=== 5. Honest AI try-on boundary and compliance ===")
    print()
    print("- AI try-on is a preview for silhouette, length, bangs, hair color, and face-shape")
    print("  pairing. It cannot replace cap fit, lace texture, hair density, or natural-light")
    print("  photos and video of the actual unit.")
    print("- Disclose the affiliate relationship clearly in the language of your audience.")
    print("- If a post is part of any paid incentive program, check the live program response")
    print("  first and clearly disclose both the incentive and any potential sales commission.")
    print('  Example: "WigTryAI may pay me for this post and I may earn a commission if you')
    print('  buy through my link."')
    print("- Do not promise reward slots, approval, guaranteed income, or a specific result.")
    print("- Do not fabricate reviews, experiences, or earnings screenshots.")
    print('- For website links, use rel="sponsored nofollow".')
    print("- Never ask an agent to collect a payout email or submit a withdrawal; the verified")
    print("  account owner handles payouts at https://wigtryai.com/affiliate/join.")
    print("- This script only reads public data. It does not post, bulk-message, or automate")
    print("  outreach; follow platform rules and rate limits.")


def print_attribution_paths():
    print()
    print("=== 6. Attribution: connect your own tracked link ===")
    print()
    print("Path A - no-code link (no API key needed):")
    print("  1. Open https://wigtryai.com/affiliate/join")
    print("  2. Choose Option 1 (email, quick code without sign-in) or Option 2 (Google/email sign-in).")
    print("  3. Append ?ref={ref_code}&src={channel}&subid={post_slug} to any public page, e.g.")
    print("     https://wigtryai.com/virtual-wig-try-on?ref=YOUR_REF_CODE&src=blog&subid=bob-preview")
    print("  4. Replace [link] in the draft above with that tracked URL.")
    print()
    print("Path B - Remote MCP with OAuth 2.1 + PKCE:")
    print("  Endpoint: https://wigtryai.com/api/mcp")
    print("  Anonymous tools include get_program_terms, list_campaigns, and search_styles.")
    print("  After sign-in: get_my_account, create_tracked_link, get_performance_stats,")
    print("  get_rewards, get_commissions, and report_publication.")
    print()
    print("This script does neither: it only reads public data. It never authenticates,")
    print("never creates links, and never publishes.")
    print()
    print("Reminder: verify the live program response before advertising optional task")
    print("rewards. Never promise slots, approval, or guaranteed earnings.")


def main():
    print("WigTryAI Affiliate API - zero-dependency read-only quickstart")
    print("No API key, no login, no writes. Three public GET requests only.")
    print("Always treat the live response as the source of truth.")

    failed = []

    result = get_json(PROGRAM_URL)
    if result is None:
        failed.append("program")
        print()
        print("=== 1. Live affiliate program snapshot ===")
        print("Unavailable. Do not advertise task rewards.")
    else:
        print_program(result[0], result[1])

    result = get_json(CAMPAIGNS_URL)
    if result is None:
        failed.append("campaigns")
        print()
        print("=== 2. Blog campaigns ===")
        print("Unavailable.")
    else:
        print_campaigns(result[0], result[1])

    result = get_json(STYLES_URL)
    if result is None:
        failed.append("styles")
        print()
        print("=== 3. Sample bob styles ===")
        print("Unavailable.")
    else:
        print_styles(result[0], result[1])

    print_draft()
    print_boundaries()
    print_attribution_paths()

    print()
    print("Done. Read-only quickstart finished.")
    if failed:
        print("Failed endpoint group(s): " + ", ".join(failed), file=sys.stderr)
        print("Check connectivity, retry later, and verify the URLs in a browser.", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
