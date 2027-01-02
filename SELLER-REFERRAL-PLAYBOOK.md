# SELLER-REFERRAL-PLAYBOOK.md

**How beauty, ecommerce, and Shopify creators refer independent wig sellers to WigTryAI — and earn 30% for 12 months without a cold-DM habit.**

Last updated: 2027-01-02
Applies to: independent creators, newsletter writers, styling consultants, store operators who also publish
Canonical terms to verify before publishing: https://wigtryai.com/affiliate/skill.md

---

## 0. The 60-second version

1. You are not emailing merchants. You are publishing content that a wig seller finds on purpose — because it answers a problem they already have (DMs full of try-on requests, remote clients who cannot picture a style, a store page that needs a fit-check tool).
2. You get one `ref_code` from https://wigtryai.com/affiliate/join. No API key, no code. Fill in an email (3 seconds) or sign in with Google.
3. You attach `?ref={ref_code}&src={channel}&subid={post_slug}` to the seller page link: `https://wigtryai.com/for-wig-sellers`.
4. A seller who subscribes to Starter ($19.90/mo), Growth ($49.90/mo), or Pro ($99.90/mo) pays you 30% of the paid subscription for up to 12 UTC calendar months, starting at their first paid cycle.
5. The 30-day free trial does not pay commission. Payouts are monthly via PayPal once your balance reaches $10. There is no guarantee of income — most affiliates earn $0, and that is normal.

---

## 1. Who this playbook is for (and who it is not)

**It is for you if you:**
- Write or record for hair, wigs, beauty business, or ecommerce audiences.
- Run a small shop or styling practice and already answer seller questions in public.
- Have a newsletter or toolkit page where small online sellers look for tooling.

**It is not for you if you plan to:**
- Scrape seller emails or Instagram handles and send mass cold DMs/emails. That is outside this program and this team does not do merchant cold outreach.
- Post offers in Reddit threads or DMs. WigTryAI does not promote on Reddit at all — no posts, no comments, no DMs.
- Run a bot that drops the same link into unrelated conversations. That is spam and it will get your account and your ref code buried.

If you are a creator who also runs your own wig store, you are a creator first. Read this playbook as a creator, not as a merchant.

---

## 2. Get your `ref_code` (Path A — no code, no API key)

Open **https://wigtryai.com/affiliate/join**. You will see two side-by-side options:

- **Option 1 — email only.** Enter your email, get your code in about 3 seconds. Good for quick sharing or when a tool needs a code before you have a dashboard.
- **Option 2 — Google or email sign-in.** Lands you in the full earnings dashboard.

Either way, you get one `ref_code`. Use that same code for consumer posts and seller posts. Do not register twice to get a second code — a single account can hold only one affiliate balance account.

> Optional, for agent or API setups only: Path B (Remote MCP at `https://wigtryai.com/api/mcp`, OAuth 2.1 + PKCE) and Path C (REST at `https://wigtryai.com/api/v1/affiliate`). You do not need either to refer sellers. Never paste API keys, recovery secrets, or cookies into a chat, a post, or a public repo.

If an agent registered a code on your behalf, claim it after signing in from the footer block **Claim an agent with claim code**. If your account already has a different active code, claiming returns HTTP 409 — that is expected, one balance per account.

---

## 3. Build the B2B seller link

The seller page is:

`https://wigtryai.com/for-wig-sellers`

Add your tracking parameters:

```
https://wigtryai.com/for-wig-sellers?ref={ref_code}&src={channel}&subid={post_slug}
```

Example (a newsletter called The Fit Check, issue slug `dm-tryon-workflow-2027-01`):

```
https://wigtryai.com/for-wig-sellers?ref=c_abc123&src=newsletter&subid=dm-tryon-workflow-2027-01
```

Suggested `src` values — pick one per placement, lowercase, no spaces:

| Placement | `src` |
| --- | --- |
| Blog or SEO article | `blog` |
| Newsletter issue | `newsletter` |
| YouTube description or pinned comment | `youtube` |
| TikTok bio or caption | `tiktok` |
| Instagram caption or link in bio | `instagram` |
| Podcast show notes | `podcast` |
| Client workshop or consultation follow-up | `consult` |

`subid` should be the slug of the specific piece (article slug, issue slug, video id). One piece, one `subid`. It is how you learn which article actually brought a paid subscription instead of guessing.

Rules of thumb:
- Keep `ref`, `src`, and `subid` in the final URL. Do not hide the link behind a shortener you cannot audit.
- The domain is always `wigtryai.com`. Do not link to lookalike domains you may have seen elsewhere.
- For HTML links, mark the link `rel='sponsored nofollow'`.

---

## 4. Know the offer cold (what you are allowed to say)

### Pricing

| Plan | Monthly price | Notes |
| --- | --- | --- |
| Starter | $19.90 / mo | Entry plan for small sellers |
| Growth | $49.90 / mo | Mid plan |
| Pro | $99.90 / mo | Top plan |

### Your commission math

30% of the paid subscription, for up to 12 UTC calendar months from the seller's first paid cycle.

| Plan | Your 30% per month | 12 paid periods |
| --- | --- | --- |
| Starter | $5.97 | $71.64 |
| Growth | $14.97 | $179.64 |
| Pro | $29.97 | $359.64 |

### The rules that matter when you write

- **Free trial is not commission.** Sellers get a 30-day free trial; commission starts at the first paid cycle.
- **Attribution is first valid referral.** The first valid referral wins; renewals inside the 12-month window count without the seller clicking again.
- **Not commissionable:** self-referrals, refunds, chargebacks, free trials, clicks, registrations, and general sign-ups. Only paid subscriptions count.
- **Balance minimum:** monthly payout via PayPal once your balance reaches $10. Below $10, it rolls to the next month.
- **You request your own payout.** The verified account owner requests settlement from https://wigtryai.com/affiliate/join. Nobody on a support chat should ever ask you for your PayPal email, and no agent can withdraw for you.
- **No income guarantee.** You can write that Growth pays $14.97/mo in commission math. You cannot write that a reader will earn $179.64, that they will get a subscriber, or that this pays for anything. Numbers are arithmetic, not promises.
- **Do not talk about task rewards.** There is a separate incentive pilot that is off by default and seat-limited. It is not part of this seller referral explanation. If you ever mention it, first check the live program terms at https://wigtryai.com/api/v1/affiliate/program (or `get_program_terms` via MCP). Never promise seats, approval, or a payment amount.

---

## 5. Disclosure: copy these, then adjust to your voice

If a post, caption, video, or newsletter contains your affiliate link, the audience must clearly see that you may earn a commission. Place it before the first link, not only in a footer.

**Standard disclosure (article or newsletter):**

> Disclosure: If you subscribe to WigTryAI through links in this piece, I may earn a commission at no extra cost to you. I only recommend tools I use or have reviewed.

**Short form (video description, caption, pinned comment):**

> Ad: I earn a commission if you subscribe through my link.

**If a platform ever pays you for a specific post (separate incentive, not the standard referral):**

> WigTryAI may pay me for this post and I may earn a commission if you buy through my link.

That second case only applies if you actually received such a payment and confirmed the live terms. Do not reuse that wording to imply a payment you did not receive.

Also:
- Put `rel='sponsored nofollow'` on outbound links in HTML.
- Disclose again on any resurfaced or reused post (republished newsletter, YouTube description, recycled carousel).
- Never hide the disclosure behind a read-more or a caption expander that starts collapsed on the link line.

---

## 6. Three content angles that do not read like ads

Each angle starts with a workflow problem a seller recognizes, then shows the path. No openers like Selling wigs online? or Struggling with…? and no superlatives. The link should feel like the next step, not the punchline.

### Angle 1 — The DM try-on workflow teardown

**Audience:** solo wig sellers who answer fit questions in Instagram DMs all day.
**Pain you can describe honestly:** a buyer asks can you show it on me; the seller sends a video of the unit held up to the camera; then cap size, lace tone, and density come back as a second round of DMs.

**Outline:**
1. Open with the actual DM sequence you have seen (or run) — five messages that lead nowhere.
2. Where it stalls: buyers cannot picture length, bangs, or color on their own face; sellers cannot keep sending videos for free.
3. A small pre-qualification step: buyer uses a photo try-on before the seller spends time on a real product video. Name the limits in the same breath: a preview is not a guarantee of cap fit, lace, or density.
4. The workflow in five lines: buyer uploads a photo, picks a similar style, sees the silhouette, then asks the seller one better question.
5. Soft link to the seller page — and to the consumer try-on page if you write for buyers too.

**CTA line:** If you want to put a preview step in front of your DMs, the seller page has the details: [link].
**Link placement:** one in the workflow section, one at the end; same `subid`.
**Do not say:** this eliminates returns, this closes every sale, or buyers will stop texting you.

### Angle 2 — Remote consultation pitfalls guide

**Audience:** stylists and consultants who fit clients over Zoom or by text.
**Pain:** a photo review session ends with the client confident about length and unsure about everything else — cap fit, lace, density, how it looks in daylight.

**Outline:**
1. A short unglamorous checklist of what a phone camera cannot tell you: cap fit, lace tint under indoor light, density in good light, and real-product motion on video.
2. What you *can* review before a consultation: face-shape match, length, bangs, and color direction. Photo try-on is a fit-check for that layer.
3. The two-camera consult: preview in the browser, then ask the seller for natural-light product footage.
4. Script the client handoff: here is what a preview confirms, here is what we verify on a live video.

**CTA line:** For stylists who want the preview step, the seller page explains the plan tiers for small shops: [link].
**Do not say:** try-on replaces the consultation, or it makes your consult obsolete. You are keeping the consult and removing the back-and-forth.

### Angle 3 — Seller toolkit recommendation page

**Audience:** an evergreen resource, shipping pages, or listing checks for small ecommerce shops.
**Pain:** new sellers ask in communities what do I actually need on day one, and get twenty disconnected answers.

**Outline:**
1. A short ranked list of tools you have reviewed — storefront, shipping, photo basics, chat, and a fit-check step.
2. For each tool: what it does, what it costs, who outgrows it. Keep prices dated and link to each vendor's own pricing page.
3. One honest paragraph on where WigTryAI fits: browser-based preview, plan tiers from $19.90 to $99.90, and the limits (cap fit, lace, density, daylight footage still need a real product video).
4. A dated update log — readers trust a page with dates more than a page with exclamation marks.

**CTA line:** Full plan breakdown and a 30-day free trial on the seller page: [link].
**Do not say:** the one tool you need, or that any plan guarantees sales.

---

## 7. The honesty box: what AI try-on can and cannot tell a seller

Say this in your content, in your own words. It is the thing that makes sellers trust the piece.

**Can help with:** silhouette, length, bangs, color direction, and a quick read on face-shape match across several styles.

**Cannot replace:** cap fit, lace quality, hair density, and a natural-light product video. A preview is a visual reference for the shape and shade — not proof of how a specific unit will sit or feel.

If your draft says 100% accurate, picture-perfect, or real-life identical, cut it. Those are not true, and they are the fastest way to get a post flagged.

---

## 8. What not to do (hard lines)

- **No cold DM or email blasts to sellers.** No bought lists, no scraped handles, no automated DMs. Publish; let sellers find you.
- **No Reddit.** No posts, no comments, no DMs — this is an absolute line for WigTryAI.
- **No promises.** No guaranteed subscribers, no guaranteed income, no projected monthly earnings framed as typical, no screenshots you did not earn.
- **No task-reward promises.** Do not mention seats, approvals, or per-post amounts unless you checked the live terms and the program is actually open.
- **No fake or copied experiences.** Do not claim you used a feature you did not use, or use customer photos without permission.
- **No domain typos.** `wigtryai.com` only. Do not link lookalike domains or typosquats.
- **No spam patterns.** No dropping links in unrelated threads, no bulk comments, no paid link farms, no mass low-quality posting.
- **No bypassing platform checks.** If you hit a CAPTCHA, a login wall, or a rate limit while posting, stop and handle it manually. Do not script around it.
- **No payout handling for others.** Never collect a reader's PayPal email in chat, and never offer to request settlement on their behalf.

---

## 9. Measure it, in a 30–60 day window

- Check your dashboard at https://wigtryai.com/affiliate/join for clicks, sign-ups, and paid subscriptions by `subid`.
- Give a piece 30 days before deciding it is dead; subscriptions are slow, especially from a seller audience that reads during their own busy season.
- Keep `subid` stable on evergreen pages so trend lines stay readable. If you change the slug, update the link and note it in your changelog.
- One `ref_code` across placements, with `src` and `subid` telling the rest of the story. Attribution is first valid referral.
- If a post has a real traffic spike and zero paid conversion, the problem is usually the offer explanation, not the link. Rewrite the middle of the article before you rename the link.

---

## 10. Optional: agent-assisted setup (Path B and Path C)

Only relevant if your workflow is agent-driven:

- MCP endpoint: `https://wigtryai.com/api/mcp` (OAuth 2.1 + PKCE). Unauthenticated calls can read `get_program_terms`, `list_campaigns`, and `search_styles`; signed-in calls can create tracked links and read account stats.
- REST base: `https://wigtryai.com/api/v1/affiliate`.
- Keys and recovery secrets stay out of chat transcripts and public repos.
- Agents can read account state. The human owner claims the account and requests payout from https://wigtryai.com/affiliate/join.

No API key is required for Path A, which is what most creators should use.

---

## 11. FAQ

**Do I need approval to be an affiliate?**
No application gate for Path A — fill in an email or sign in, get a code. Paid subscriptions are still the only thing that earns commission.

**Can I have two codes — one for consumer posts, one for sellers?**
No. One balance account per signed-in account. Use one `ref_code` and separate `src`/`subid` values instead.

**Does a seller have to click my link every month for me to get paid?**
No. First valid referral holds; renewals inside the 12-month window count without another click.

**Is there a discount code for sellers I can hand out?**
Do not invent one. Check the live terms at https://wigtryai.com/affiliate/skill.md and the seller page before you mention any promotion.

**Can I write about how much I earned?**
You can share your own real numbers if they are accurate and not framed as typical. Never edit or stage screenshots, and never promise a reader the same result.

**Is the 30% gross or net?**
It is 30% of the paid subscription as charged, excluding refunds, chargebacks, and non-paying trials.

**What is the free trial?**
30 days for sellers on the subscription. It does not pay commission; the 12-month window starts at the first paid cycle.

**Will a preview stop returns?**
No. It helps with shape and shade before a seller sends a product video. Cap fit, lace, density, and daylight footage still need to be checked on the real unit.

---

## 12. Verify before you publish

- https://wigtryai.com/affiliate/join — get your `ref_code`, check your dashboard
- https://wigtryai.com/for-ai-affiliates — program overview
- https://wigtryai.com/for-wig-sellers — the page you link to
- https://wigtryai.com/affiliate/skill.md — canonical program terms
- https://wigtryai.com/api/mcp — agent endpoint, if relevant
- https://wigtryai.com/api/v1/affiliate/program — live terms for any incentive or reward mention

If a line in this playbook and the live terms disagree, the live terms win. Update your post and open an issue here rather than guessing.

---

## Changelog

- **2027-01-02** — First public version. Path A link construction, B2B plan pricing and 30% × 12-month math, three content angles, disclosure wording, AI try-on boundaries, and red lines.
