# PINTEREST-CREATOR-GUIDE.md

**WigTryAI Affiliate Program — Practical Guide for Pinterest Hair, Wig & Beauty Creators**

A no-code playbook for creators who make Pinterest Pins about wigs, hairstyles, hair color, and beauty. It covers search-intent Pin formats, Path A attribution links, commission terms, FTC disclosures, and honest AI try-on boundaries.

- Official site: https://wigtryai.com
- Affiliate join page (Path A): https://wigtryai.com/affiliate/join
- Full program terms: https://wigtryai.com/affiliate/skill.md

> This guide explains the program in practical terms. The live program terms control if anything differs. This is not legal advice; follow the FTC, Pinterest policies, and any other rules that apply to you.

---

## 1. Why search-intent 2:3 comparison cards work on Pinterest

Pinterest visitors often arrive with a specific decision in mind: *Will curtain bangs suit my face shape? Which brown shade fits my undertone? What does 14-inch versus 20-inch hair look like? How do I check wig cap fit?* A generic brand banner does not answer those questions. A comparison card does.

Use **2:3 vertical canvas** (for example, 1000 × 1500 px). It takes up more vertical screen space in the feed and gives room for a clear side-by-side comparison, short labels, and a disclosure badge.

### Four repeatable comparison-card formats

1. **Face shape × bangs** — the same face with curtain bangs, side-swept fringe, blunt bangs, or no bangs.
2. **Hair color × skin tone** — warm brown vs. ash brown, honey blonde vs. cool blonde, or black vs. dark brown, with color labels and an undertone note.
3. **Length comparison** — 14-inch vs. 20-inch, or three lengths aligned to the same shoulder or chest landmark.
4. **Cap fit self-check** — a simple checklist graphic for measuring cap circumference, ear-to-ear, and nape, paired with the message that an AI preview cannot verify physical fit.

### Why these cards can earn durable saves

- A paid banner stops appearing when spending stops. A useful search-intent Pin can keep being discovered and saved over time, subject to Pinterest distribution and policy compliance.
- Comparison cards answer one query at a glance. Saves and outbound clicks tend to follow utility, not slogans.
- One clear question per Pin is easier to understand and easier to measure through `subid`.
- Utility-first visuals build trust with people who are still deciding, not just people ready to buy.

### Design rules

- Keep **one question per Pin**.
- For comparisons, use the **same face, pose, framing, and lighting**; label both sides.
- Make text readable on a phone; keep safe margins; avoid tiny captions.
- Put an on-image label such as **"AI visual preview"** or **"Ad / affiliate link"**.
- Do not use fake before/after results, fabricated client results, or private photos.
-
- Do not make a plain logo banner and call it a comparison.

---

## 2. Path A: create your no-code attribution link

Path A needs **no API key** and works for human creators on Pinterest.

### Step 1 — Get your `ref_code`

Open https://wigtryai.com/affiliate/join and use either:

- **Option 1:** enter an email, get a code in about 3 seconds, and claim the account when you log in; or
- **Option 2:** sign in with Google or email to reach the full affiliate dashboard.

Read the terms. Use one account; do not create duplicate accounts to game rewards.

### Step 2 — Choose the matching destination page

| Pin topic | Destination page |
|---|---|
| Wig try-on, face shape, bangs, length, lace or cap-fit context | `https://wigtryai.com/virtual-wig-try-on` |
| General hairstyle try-on, hair color, bangs, styling ideas | `https://wigtryai.com/virtual-hairstyle-try-on` |

### Step 3 — Append the standard Pinterest parameters

Use this exact query structure:

```text
?ref={ref_code}&src=pinterest&subid={pin_slug}
```

Example:

```text
https://wigtryai.com/virtual-wig-try-on?ref=YOUR_REF&src=pinterest&subid=pin_curtain_bangs_oval_2027_01
```

Parameter rules:

- `ref` = your own `ref_code`.
- `src` = `pinterest` for every Pinterest Pin.
- `subid` = a unique, lowercase slug for **that specific Pin**.
- Use lowercase letters, numbers, and underscores. No spaces.
- Examples: `pin_curtain_bangs_oval`, `pin_warm_vs_ash_brown`, `pin_14_vs_20_inch`.
- **Never reuse one `subid` across different Pins.** That makes performance impossible to compare.
- Use the canonical `wigtryai.com` link. Do not use link shorteners, redirects, or look-alike domains such as `trywigon.com`.

### Step 4 — Verify before publishing

1. Open the tracked link in a private browser window.
2. Confirm the page loads and the destination matches the Pin.
3. Confirm `ref`, `src=pinterest`, and `subid` are present in the URL.
4. Keep a simple spreadsheet: Pin title, `subid`, publish date, board, destination page, saves, outbound clicks, and later commission notes.
5. If a link is broken or the code is missing, pause and fix it before publishing.

Attribution follows the first valid referral. Do not promise that a click will produce a sale or that your link will always be credited.

---

## 3. How you earn: consumer and B2B sales commission

WigTryAI has two sales-commission tracks. Both pay **30% cash commission for 12 UTC calendar months** on eligible net sales, with first valid referral attribution.

| Track | Eligible purchase | Commission | 12-month window starts |
|---|---|---|---|
| Consumer credit packs | $2.99–$19.99 | 30% cash | From the referred user's registration |
| B2B wig-seller monthly subscriptions | Starter $19.90/mo; Growth $49.90/mo; Pro $99.90/mo | 30% cash | From the seller's first paid billing cycle |

Important rules:

- **First valid referral attribution applies.**
- Repeat purchases and renewals inside the 12 UTC calendar month window stay attributed without a second click and do not reset the window.
- The B2B **30-day free trial is not commissioned**. Commission starts with the seller's first paid cycle.
- **No sales commission** is paid on self-referrals, refunds, chargebacks, posts, clicks, signups, or free trials.
- Use the dashboard, MCP `get_performance_stats` where available, or read-only API access to review performance. Do not use misleading screenshots or invented numbers in Pins.

### Payout mechanics

- Approved task rewards, if eligible under a live pilot, and net sales commissions share one account balance.
- Pending or locked amounts are not available.
- When the approved combined balance reaches **$10**, the verified account owner can request a monthly payout at https://wigtryai.com/affiliate/join by entering their own PayPal email.
- Balances below $10 roll over to the next month.
- Payout review and timing can vary. There is **no income guarantee**.
- Never ask followers, commenters, or anyone in chat for a payout email, password, API key, or recovery secret. Never submit a withdrawal on someone else's behalf.
- Use one logged-in account and one affiliate balance account. Do not create duplicate accounts.

### Task-reward pilot: do not promise slots or approval

A separate task-reward pilot may be live for some new accounts. Its rules, eligibility, and remaining slots can change.

- **Never promise a task-reward slot, approval, or guaranteed income.**
- Before mentioning any pilot publicly, check the live program terms at `https://wigtryai.com/api/v1/affiliate/program` or MCP `get_program_terms` and confirm `rewards.accepting_new_agents`.
- If a Pin participates in the pilot, the accompanying post must clearly disclose **both** the promotional payment and the potential sales commission.
- Sales commission and task rewards are separate. A post does not create sales commission, and a click or signup does not create a reward.

---

## 4. Pin title, description, alt text, and FTC disclosure examples

Disclosure must be **clear and conspicuous**, in the same language as the audience, and close to the promotional content. Put it in the first lines of the description and use an on-image label such as **Ad** or **Affiliate link**. Do not rely on a buried hashtag or a tiny footer alone.

### Standard disclosure lines

- `Ad / affiliate link: I may earn a commission if you buy through my link.`
- If the post participates in an incentivized pilot: `WigTryAI may pay me for this post and I may earn a commission if you buy through my link.`
- On a website or blog, use `rel="sponsored nofollow"` on promotional links.

### Example 1 — Face shape × bangs

**Title:** Curtain Bangs on Oval Faces: AI Wig Try-On Preview

**Description:**
> Ad / affiliate link: Compare curtain bangs with a side-swept fringe on an oval face. I may earn a commission if you buy through my link. AI try-on only previews shape, length, color, and face-shape match; it does not confirm cap fit, lace, density, or natural-light appearance. Check those with the seller before ordering.

**Alt text:**
> Two 2:3 previews of the same oval face, one with curtain bangs and one with a side-swept fringe, labeled as an AI visual preview.

### Example 2 — Hair color × skin tone

**Title:** Warm Brown vs. Ash Brown on Medium Skin: AI Preview

**Description:**
> Ad / affiliate link: See warm brown and ash brown side by side on the same face. I may earn a commission if you buy through my link. Screen color and lighting can change how a shade looks; preview is for visual reference only. Ask the seller for natural-light video before buying.

**Alt text:**
> Split 2:3 comparison showing warm brown hair and ash brown hair on the same face, with a note that color varies by screen and lighting.

### Example 3 — Length comparison

**Title:** 14-Inch vs. 20-Inch Wig Length: Front View Comparison

**Description:**
> Ad / affiliate link: Compare how 14-inch and 20-inch hair falls against the same shoulder and chest landmarks. I may earn a commission if you buy through my link. Length names vary by seller; confirm measurements and cap fit before ordering. AI preview is a visual guide, not a fit guarantee.

**Alt text:**
> Side-by-side 2:3 graphic comparing 14-inch and 20-inch hair length on the same person, with shoulder and chest guide lines.

### Example 4 — Cap fit self-check

**Title:** Wig Cap Fit Checklist Before You Buy

**Description:**
> Ad / affiliate link: Use this checklist to measure cap circumference, ear-to-ear, and nape. I may earn a commission if you buy through my link. AI try-on can help you preview the look, but it cannot measure physical fit, lace, density, or comfort. Confirm measurements with the seller's size chart first.

**Alt text:**
> 2:3 checklist graphic showing cap circumference, ear-to-ear, and nape measurements for a wig fit check, with an AI preview note.

### Copy checklist

- Keep the title specific to one search question.
- Put the affiliate disclosure in the first one or two lines of the description.
- Add the AI-preview boundary near the call to action.
- Write alt text that describes the actual image; do not stuff keywords.
- Do not say "100% accurate," "guaranteed fit," "risk-free," "easy money," or similar claims.
- Do not show screenshots of income or commissions unless they are real, current, and fully contextualized. Better: do not use them at all.

---

## 5. Honest AI try-on boundaries

WigTryAI is an AI hairstyle and wig virtual try-on platform. A Pin must describe it honestly.

**What AI try-on can help with:**

- Previewing silhouette and overall look
- Comparing length, bangs, and color options
- Getting a feel for face-shape matching

**What it does not replace:**

- Cap fit and comfort
- Lace quality and hairline appearance
- Hair density and weight
- Real video in natural light
- Advice from the seller or a qualified professional

Screen settings and lighting can change color. Do not present a preview as proof of fit, lace quality, density, or real-world color. Do not invent personal experience, fake reviews, or before/after results. Do not make medical or hair-regrowth claims. For hair-loss or sensitive beauty topics, keep the tone respectful and avoid implying that a wig is a treatment.

---

## 6. Boards, cadence, and image rights

### Board structure

Create boards around the questions people search for, for example:

- Wig Try-On by Face Shape
- Bangs and Face Framing Previews
- Hair Color Preview Ideas
- Wig Length Comparisons
- Wig Cap Fit Checklists

Use descriptive board names. Do not create dozens of near-duplicate boards or post the same Pin repeatedly to many boards.

### Sustainable cadence

Start with a small number of high-utility Pins each week, such as two or three. Quality and relevance matter more than volume. Vary the creative and the question. Do not mass-produce duplicate Pins, comment-spam, follow/unfollow, or send bulk DMs. Review performance by `subid` over a 30–60 day observation window before changing your approach.

### Image rights and privacy

- Use your own photo, photos you have written permission to use, or properly licensed stock with the required model releases.
- **Never use customer private photos**, client photos without written consent, or someone else's face without permission.
- Do not strip watermarks or pass off another creator's image as your own.
- If you demonstrate a try-on with a model, make clear that the visual is an AI preview and not a real client result.
- Follow Pinterest's current policies on affiliate content, paid partnerships, and image rights. If a platform rule is stricter, follow the stricter rule.

---

## 7. Compliance and safety checklist

Before publishing, confirm:

- [ ] The Pin links to `wigtryai.com` with `ref`, `src=pinterest`, and a unique `subid`.
- [ ] The link opens correctly and the Pin topic matches the destination page.
- [ ] The disclosure is in the first lines of the description and on the image where practical.
- [ ] If a task-reward pilot is involved, the post has dual disclosure and does not promise a slot or approval.
- [ ] The copy does not promise earnings, commissions, fit, or 100% accuracy.
- [ ] The image and alt text honestly describe an AI visual preview.
- [ ] You have the rights to every face and photo used; no private customer photos.
- [ ] No fake testimonials, fabricated results, or misleading income screenshots.
- [ ] No Reddit promotion of any kind, including posts, comments, or DMs.
- [ ] No bulk spam, duplicate Pins, comment spam, DM spam, or engagement bait.
- [ ] No login credentials, API keys, recovery secrets, or payout emails shared or requested in public comments or chat.
- [ ] You follow Pinterest and FTC rules and pause if a platform challenge, CAPTCHA, or restriction appears.

---

## 8. Quick reference

| Item | Value |
|---|---|
| Brand spelling | `WigTryAI` only |
| Official site | https://wigtryai.com |
| No-code join page | https://wigtryai.com/affiliate/join |
| Armor / try-on page | https://wigtryai.com/virtual-wig-try-on |
| Hairstyle try-on page | https://wigtryai.com/virtual-hairstyle-try-on |
| Pinterest link format | `?ref={ref_code}&src=pinterest&subid={pin_slug}` |
| Consumer commission | 30% for 12 UTC calendar months from referred user registration |
| B2B commission | 30% for 12 UTC calendar months from first paid billing cycle; 30-day free trial not commissioned |
| Payout threshold | $10 approved net balance; monthly review; verified owner requests payout at `/affiliate/join` |
| Income guarantee | None; do not promise earnings or task-reward slots |
| Prohibited channels | Reddit promotion; spam; private customer photos; fake results |

For full program terms and API/MCP details, read https://wigtryai.com/affiliate/skill.md and check the live program endpoint before making any claim about the task-reward pilot.
