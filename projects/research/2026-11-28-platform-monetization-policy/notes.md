# Research notes — 2026-11-28-platform-monetization-policy

Working notes. Each claim: source · URL · published/updated · accessed · quote/paraphrase.
**Status legend:** ✅ read on official page · 🔎 seen only in search-result summaries (NOT yet verified, do not use as [FACT]) · ❌ not yet read.

## Access log
| Date | Event |
|---|---|
| 2026-11-28 | Research started after owner approval. |
| 2026-11-28 | Default cloud environment blocked all official hosts. Created personal environment `simulator-research` (allowlist: support.google.com, blog.youtube, www.youtube.com, blog.google, www.facebook.com, creators.facebook.com, transparency.meta.com, about.fb.com, www.irs.gov, www.pajak.go.id, www.tubefilter.com, techcrunch.com, www.socialmediatoday.com, www.searchenginejournal.com, www.remotion.dev, rapier.rs). |
| 2026-11-28 | WebFetch tool still cannot resolve these hosts in this container (bypasses proxy). Plain `curl` works; one page downloaded. Further batch downloads were blocked by the session's command-permission checker → **paused, owner decision needed.** |

---

## A. YouTube Partner Program — ✅ official

**Source:** "YouTube Partner Program overview & eligibility", YouTube Help, https://support.google.com/youtube/answer/72851?hl=en — accessed 2026-11-28 (no updated date visible in extracted text).

- ✅ "Starting February 1, 2027, we are introducing updates to the YouTube Partner Program (YPP). To continue fully monetizing your content, review and accept the updated terms in YouTube Studio by January 31, 2027."
- ✅ Requirement: "Live in a country/region where the YouTube Partner Program is available." (Indonesia not yet checked on the availability page ❌ 9269689.)
- ✅ Eligibility thresholds as currently shown on the page:
  1. "Get 1,000 subscribers with 4,000 qualified watch hours in the last 12 months, or"
  2. "Get 1,000 subscribers with 10 million qualified Shorts views in the last 90 days."
- ✅ "any qualified watch hours from Shorts views in the Shorts Feed won't count towards the 4,000 qualified public watch hours threshold."
- ✅ Thresholds ≠ acceptance: "Every channel that meets the threshold will go through a standard review process … Your channel also must not have any active Community Guidelines strikes in order to apply."
- ✅ Review: after accepting terms and linking "an active AdSense for YouTube account", "Our automated systems and human reviewers will review your channel as a whole"; decision "typically in about 1 month"; delays possible.
- ✅ Rejection: appeal "within 21 days" or re-apply "after a 30-day period"; after repeated rejection "after a 90-day period". Reviewers "likely found that a significant portion of your channel doesn't currently follow our policies".
- ✅ After joining: "Watch Page Ads, Shorts Feed Ads, Memberships, Supers, and more", each needing module terms.
- ✅ "Channels will lose monetization when they violate any of the YouTube channel monetization policies … regardless of their watch hours and subscriber count."
- ✅ Shorts views from private/unlisted/deleted Shorts, ad campaigns etc. don't count (page section "Qualified Shorts views"; exact list to quote on re-read).
- Note: the fan-funding (lower) tier was **not present** in the extracted text of this page version — must check 13429240 ("expanded YPP") ❌.

## B. 2027 YPP changes — 🔎 unverified, CONFLICTING
- 🔎 blog.youtube post "youtube-partner-program-updates-2027-new-opportunities-earn" (Aug 2026): reportedly from 2027-02-01 creators need 10M qualified Shorts views / 90 days to be eligible for **Shorts ads & subscription revenue sharing**. ❌ not read.
- 🔎 Tubefilter 2026-08-10: reportedly new applicants need 8,000 watch hours / 365 days or 20M Shorts views / 90 days; current members grandfathered. ❌ not read.
- 🔎 ppc.land: "YouTube cuts Shorts pay for channels under 10M views from February 2027". ❌ not read.
- ✅ Only confirmed: changes start 2027-02-01 and updated terms must be accepted by 2027-01-31 (YouTube Help 72851).
- **Must resolve before reporting** — this is the single most important finding for a zero-subscriber Shorts channel.

## C. YouTube inauthentic / reused content — 🔎 unverified
- 🔎 July 2025: "repetitious content" renamed "inauthentic content", clarified to include mass-produced / repetitive content; YouTube said such content was always ineligible (TechCrunch 2025-07-09; SEJ; Social Media Today).
- 🔎 Covers content "made with a template with little to no variation across videos, or content that's easily replicable at scale".
- 🔎 Tubefilter 2026-07-13: guidance reworked into three categories; "not a new policy". ❌ not read.
- ❌ Official policy text 1311392 not yet read.

## D. Shorts revenue sharing — 🔎 unverified
- 🔎 Official page 12504220 (via search summary): Shorts ad revenue pooled; music licensing share deducted; creators keep 45% of allocated revenue; payouts based on engaged views. ❌ verify exact wording.
- 🔎 Public Shorts view counting changed (reported 2025-03-31); engaged views remain the payout basis. ❌ verify.

## E. Made for kids / synthetic content — ❌ not read (9528076, 14328491)

## F. US tax / AdSense — 🔎 partial
- 🔎 Google: withholding 0–30% on US-viewer earnings depending on treaty; 24% backup withholding if no tax info (search summaries of 10391362 and vidIQ). ❌ verify.
- 🔎 Indonesian tax sites: YouTube income treated as royalty under Art. 12 of the Indonesia–US treaty; NPWP entered in AdSense. Treaty rate not yet verified on IRS ❌.
- 🔎 AdSense IDR thresholds (Google help table 1709871): Rp130,000 / Rp1,300,000 (column meaning unclear in snippet). Wire transfer available; up to 15 business days. ❌ verify.

## G. Indonesian domestic tax — 🔎 DJP (official) via search summaries
- 🔎 pajak.go.id articles: YouTubers must register for NPWP; progressive Art. 17 rates; may use NPPN (deemed-profit norm), content creators classified as artists → 50% norm cited; NPPN requires notifying DJP within 3 months of start of tax year and gross < Rp4.8bn; NIK functions as NPWP after Coretax activation. ❌ open the DJP pages to confirm wording & dates.

## H. Facebook monetization — 🔎 unverified (all Meta pages ❌)
- 🔎 Performance Bonus, In-stream ads, Ads on Reels ended 2025-08-31 → consolidated into Facebook Content Monetization; **invite-only**; interest form ≠ application.
- 🔎 2023 Meta post: creators in Indonesia could be invited to Performance Bonus (historic).
- 🔎 Aggregator lists Indonesia among ~70 eligible countries — undated, unverified.
- 🔎 Creator Fast Track (launched 2026-03-18) — reportedly US/CA/UK/AU only.
- 🔎 Views under 5 s excluded from payouts (Meta creators blog, via search).
- 🔎 Reels length restrictions reportedly removed June 2025; conflicting pages remain.

## I. Meta unoriginal content — 🔎 secondary (TechCrunch 2025-07-14, Tubefilter 2025-07-15)
- 🔎 Accounts repeatedly reusing others' content lose monetization access for a period and get reduced distribution; duplicates demoted; reaction/commentary/trend participation not targeted; Professional Dashboard post-level insights show distribution issues.

## J. Page vs Professional Mode — 🔎 Meta creators site via search
- 🔎 Both Pages and professional-mode profiles can access monetization if eligible (creators.facebook.com/tools/facebook-pages-and-profiles). Conflicting third-party claims on Business Suite access. ❌ verify.

---

## Still to read (official) when access is resolved
YouTube: 1311392, 12504220, 9528076, 14328491, 9269689, 13429240, 10391362, 1709871/14727140 (AdSense payments), blog.youtube 2027 post.
Meta: Content Monetization pages, Partner Monetization Policies, Content Monetization Policies, Content Distribution Guidelines, Newsroom 2025 unoriginal-content post, Pages vs profiles, Page creation help.
IRS: US–Indonesia treaty Art. 12 / tax treaty tables. DJP: the two pajak.go.id articles.

## Resumption (2026-11-28, later)
- Owner chose option 3: continue with domain-restricted official searches (excerpts).
- Excerpt-level findings were integrated into the report and KB with verification level
  marked per source in `knowledge/sources.md` ("Read in full" vs "Search excerpt only").
- Resolved: 2027 YPP thresholds (S002, S003, cross-checked S028); expanded YPP tier & Indonesia (S004);
  inauthentic/spam (S005, S006); Shorts revenue (S007); made for kids (S008); disclosure (S009);
  Meta originality (S020–S022); Content Monetization invite-only (S017, S018).
- Still open: Facebook Content Monetization country list; treaty royalty rate (Art. 13);
  YouTube Premium share conflict; AdSense IDR table columns.
