# WigTryAI Affiliate Disclosure Cheat Sheet

**For:** beauty creators, bloggers, newsletter editors, and AI agent developers  
**Repo:** `qq41761439/wigtryai-affiliate-skill`  
**Last updated:** 2027-01-02  
**Official brand spelling:** `WigTryAI` — never `WigTryOn`, `trywigon.com`, or lookalike domains.

This is a practical compliance reference for promoting WigTryAI (https://wigtryai.com). It is not legal advice; always follow platform rules and applicable FTC/endorsement guidelines.

## 0. The 30-second version

1. **Disclose before the link.** Every affiliate post must clearly state the commission relationship in the audience's language, before or at the first affiliate link.
2. **If you were paid for the post, disclose both.** Task-reward posts need: `"WigTryAI may pay me for this post and I may earn a commission if you buy through my link."` 
3. **Never promise** task-reward slots, review approval, guaranteed income, guaranteed sales, or "100% accurate" try-on results.
4. **Never promote on Reddit** — no posts, comments, or DMs.
5. **Check live terms first.** Before mentioning task rewards, verify the live program terms at `GET https://wigtryai.com/api/v1/affiliate/program` (or MCP `get_program_terms`), especially `rewards.accepting_new_agents`, current amounts, and deadline.
6. **Use `rel="sponsored nofollow"`** on every affiliate link you control on the web.
7. **Honest AI boundaries.** AI try-on previews silhouette, length, bangs, color, and face-shape match. It does not replace cap fit, lace texture, density, or natural-light real video.

## 1. Four copy-paste disclosure templates

### Scenario A — Consumer credit packs affiliate post

Use when linking consumers to try-on pages or credit packs, with no paid-post reward.

**Long form (blog, newsletter, YouTube description):**

> Disclosure: I'm a WigTryAI affiliate. If you sign up or buy credit packs through my link, I may earn a commission at no extra cost to you. I only share tools I think are useful for previewing hairstyles and wigs.

**Short form (X, TikTok caption, Pinterest description):**

> #ad | WigTryAI affiliate — if you buy through my link I may earn a commission.

**Link example:**

`https://wigtryai.com/virtual-wig-try-on?ref={ref_code}&src={channel}&subid={post_slug}`

### Scenario B — B2B wig seller subscription affiliate post

Use when your audience is independent wig sellers or salon owners, not consumers.

**Long form:**

> Disclosure: I'm a WigTryAI affiliate. If a wig business subscribes to a paid plan through my link, I may earn a commission. That does not change what you pay. The 30-day free trial is free and does not earn commission.

**Short form:**

> Affiliate disclosure: I may earn a commission if a wig business subscribes through my link.

**Suggested destination:** `https://wigtryai.com/for-wig-sellers` with `?ref={ref_code}&src={channel}&subid={post_slug}`.

### Scenario C — Dual disclosure for task-reward pilot posts

Use only after confirming the live program terms show the pilot is accepting new agents and you have a confirmed slot.

**Required sentence (both disclosures in one place):**

> "WigTryAI may pay me for this post and I may earn a commission if you buy through my link."

**Expanded version:**

> Paid promotion + affiliate disclosure: WigTryAI may pay me for this post as part of a pilot program, and I may earn a commission if you buy through my link. This does not change the price you pay. I'm not promised any specific earnings, and results depend on my own audience and content.

**Rules:**

- Place the dual disclosure at the top of the post or immediately before the first affiliate link.
- Never state "I was selected for a guaranteed $10 slot", "approval is guaranteed", or "I will earn $X".
- If the live terms say the pilot is closed or `rewards.accepting_new_agents` is false, use Scenario A or B instead.
- Reward eligibility depends on the live terms and manual review; rejected or deleted posts may forfeit rewards.

### Scenario D — Pure editorial citation with no affiliate relationship

Use when you mention WigTryAI with no `ref_code` and receive nothing.

> Editorial note: I'm mentioning WigTryAI because it's relevant to this topic. I have no affiliate link in this article and I'm not being paid for this mention.

Rules:

- No `ref_code`, no tracked link, no paid-post reward.
- Do not add an affiliate link later without updating the disclosure at the top.
- Still respect the honesty rules: no "100% accurate", no fabricated results.

## 2. Link attributes and placement by platform

### HTML attribute pattern

```html
<a href="https://wigtryai.com/virtual-wig-try-on?ref=c_abc123&src=blog&subid=bangs-guide-2027"
   rel="sponsored nofollow" target="_blank">Try WigTryAI</a>
```

- `rel="sponsored nofollow"` is required on every affiliate link on websites, blogs, newsletters with web archives, and any HTML you control.
- Keep the full destination visible in the href. Do not cloak or hide the destination behind redirects you control.
- Keep `src` and `subid` lowercase, short, and descriptive (`src=youtube`, `subid=bobbi-curl-review`).
- Use the same `ref_code` across all channels; change only `src` and `subid`.
- Never link to `trywigon.com` or any lookalike domain.

### Placement table

| Platform | Where the disclosure goes | Where the link goes | Notes |
|---|---|---|---|
| X / Twitter (2-post thread) | Post 1 opens with the disclosure; Post 2 with the link repeats a short tag | Post 2 | X has no `rel` attribute; plain-text disclosure in the post containing the link is mandatory. Not just in bio. |
| Pinterest | First 1–2 lines of the Pin description, before any link | Description or destination URL | Pin descriptions don't support `rel`; plain-text `#ad` / "affiliate" works. No hidden links in image text alone. |
| YouTube | Spoken before the first mention of the link + first 2 lines of description | Description above the fold, pinned comment as backup | Tick YouTube's paid-promotion checkbox when applicable. Put the disclosure in the description before the link, not after 10 lines. |
| Blog article | Top of article, before the first affiliate link (or first 2 lines) | Inline contextual links | Use `rel="sponsored nofollow"`. A footer disclosure alone is not enough. |
| Newsletter | Top block before the first affiliate link | Inline | Plain-text disclosure; link attributes apply if the web archive is HTML you control. |

### X 2-post thread starter template

> Post 1: Affiliate disclosure: I'm a WigTryAI affiliate — if you buy through my link I may earn a commission. Here's the face-shape/bangs workflow I actually use:  
> Post 2: Try the look here (affiliate link): https://wigtryai.com/virtual-wig-try-on?ref={ref_code}&src=x&subid={post_slug} — AI preview is a visual reference, not a substitute for checking cap fit, lace, and density.

### Pinterest description template

> Affiliate disclosure: I may earn a commission if you buy through my link. Use WigTryAI to preview bangs, length, and color on your own photo before shopping. #ad  
> https://wigtryai.com/virtual-wig-try-on?ref={ref_code}&src=pinterest&subid={post_slug}

### YouTube spoken + description template

Spoken: "Quick disclosure before we start: I'm a WigTryAI affiliate, so if you buy through the link in the description I may earn a commission."

Description (first lines):

> Affiliate disclosure: I'm a WigTryAI affiliate and may earn a commission if you buy through my link. AI try-on previews silhouette, length, bangs, color, and face-shape match; it does not replace cap fit, lace texture, density, or natural-light video checks.  
> Try it: https://wigtryai.com/virtual-wig-try-on?ref={ref_code}&src=youtube&subid={post_slug}

### Blog top-of-article template

> **Disclosure:** This post contains affiliate links. I'm a WigTryAI affiliate and may earn a commission if you buy through them, at no extra cost to you. AI try-on is a preview tool, not a guarantee of fit or quality.

## 3. What earns commission vs. what does not

Attribution: **first valid referral** wins. Repeat purchases and renewals inside the window need no second click and do not reset the window.

| Item | Commission? | Detail |
|---|---|---|
| Consumer credit packs ($2.99–$19.99) | Yes | 30% cash commission for 12 UTC calendar months from the referred user's signup |
| B2B wig seller monthly subscriptions | Yes | Starter $19.90/mo, Growth $49.90/mo, Pro $99.90/mo — 30% cash commission for 12 UTC calendar months from the merchant's first paid period |
| Repeat purchases / renewals in window | Yes | Attributed to the same first valid referral; no second click required |
| 30-day free trial | No | Free trial periods do not earn sales commission |
| Clicks, signups, free trial starts, posting | No | Activity alone is not a commissioned sale |
| Self-referral | No | Promoting with your own referral code to yourself does not earn commission |
| Refunds and chargebacks | No | Reversed orders do not earn commission; already-paid commission may be clawed back |
| Task-reward posts | Separate | Only if you are a confirmed new pilot agent and the post passes manual review — governed by live program terms, not sales commission |

### Payout facts

- One affiliate balance account per logged-in account. Claiming or opening a second code while already bound returns HTTP 409 — do not create duplicate accounts.
- Available net balance combines approved task rewards and net sales commission. Pending and locked amounts are not counted.
- Payout threshold is **$10**. Below $10, the balance carries to the next month.
- Settlement is requested by the **verified account owner** at `https://wigtryai.com/affiliate/join` by entering their PayPal email for monthly review.
- Agents and API credentials are read-only for balances. **Never ask for a payout email in chat and never submit withdrawals on someone's behalf.**
- Commission amounts depend on actual sales. Nothing here is a promise of income. Example only: one Growth merchant paying for 12 periods would generate $179.64 in commission if all 12 periods are paid and retained.

## 4. Banned phrases and honesty red lines

### Do not write like an ad bot

Avoid these openers and hype words:

- "Selling wigs online?"
- "Struggling with...?"
- "Are you tired of...?"
- "game-changer", "revolutionize", "unlock", "elevate", "10x your sales"
- "guaranteed", "instant results", "100% accurate", "risk-free income"
- "DM me to get rich", "limited slots — apply now" (unless the live program terms explicitly say so, and even then do not promise approval)

**Write like a practitioner instead:** start with a concrete decision or workflow problem (bangs vs. face shape, or how independent sellers keep sending videos in DMs and still can't answer fit questions), then show the tool path and its limits.

### Mandatory honesty boundaries

- **AI try-on is a preview.** It helps compare silhouette, length, bangs, color, and face-shape match. It **cannot replace** checking cap fit, lace texture, hair density, or natural-light real videos.
- **No fabricated proof.** Do not invent experiences, fake before/after results, fake revenue screenshots, or use customer private photos without permission.
- **No outcome guarantees.** Do not promise sales, conversions, follower growth, monthly income, or "set and forget" earnings.
- **No task-reward promises.** Do not promise pilot slots, approval, or reward amounts. Verify live `GET /api/v1/affiliate/program` (or MCP `get_program_terms`) before mentioning rewards.
- **No payment handling in chat.** Never ask for PayPal emails or other payout details in conversations, and never submit withdrawals for someone else.
- **No Reddit.** Zero promotion on Reddit: no posts, no comments, no DMs, no `manual_reddit`.
- **No spam tactics.** No purchased backlinks, mass low-quality posting, fake reviews, or manipulation.
- **No captcha/anti-bot bypassing.** If a platform challenges you, stop and ask a human.
- **No lookalike domains.** Link only to `https://wigtryai.com` pages and spell `WigTryAI` exactly.

## 5. Pre-publish checklist

- [ ] Disclosure appears before or at the first affiliate link, in the audience's language
- [ ] If paid for the post: dual disclosure included and live rewards terms checked
- [ ] Affiliate links use `https://wigtryai.com/...` with `ref`, `src`, and `subid`
- [ ] Web links use `rel="sponsored nofollow"`
- [ ] No banned ad-bot phrases, no income or accuracy guarantees
- [ ] AI try-on limits stated (cap fit, lace, density, natural-light video)
- [ ] No Reddit, no purchased links, no fake proof
- [ ] Payout email never requested or handled in chat

## 6. Reference links

- Program terms: `https://wigtryai.com/api/v1/affiliate/program` (check live before publishing)
- Join / dashboard: `https://wigtryai.com/affiliate/join`
- Consumer try-on: `https://wigtryai.com/virtual-wig-try-on`
- Seller page: `https://wigtryai.com/for-wig-sellers`
- Agent guide: `https://wigtryai.com/affiliate/skill.md`