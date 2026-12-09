# PrereqPilot SEO audit — 8 December 2026

## Summary

**Search engines currently cannot read most of the public site.** On the live site, `/sitemap.xml`, `/robots.txt`, `/features` and `/explore-programs` all redirect to `/login`. The cause is fixed in the code but is not yet deployed. Deploying it matters more than everything else here.

## Method and limits

This audit read the code, ran the app locally against a stand-in database, and requested a handful of live URLs. It did **not** measure Search Console coverage, rankings, keyword volume, backlinks, competitors or Core Web Vitals. The new content targets topics students plausibly search for; no keyword data backs those choices.

## Fixed in code (needs deployment)

| Priority | Problem | Fix |
|---|---|---|
| Critical | Crawler files and public pages redirected to login | Pages are now public unless listed as protected (`src/lib/routes.ts`) |
| Critical | The root layout set a canonical URL that other pages inherited, pointing them at the home page | Removed; each public page sets its own |
| High | Mixed use of the apex and `www` hosts | `www` everywhere, including sitemap and robots.txt |
| High | Structured data was not escaped consistently | All JSON-LD goes through one escaping component |
| Medium | Brand name repeated in some titles | Added once by the title template |
| Medium | Share image was a square logo declared as 1200×630 | New 1200×630 card |
| Medium | Structured data advertised a site search that required login | Removed |
| Low | Sitemap reported a new modification date on every request | Dates only where known |
| Low | Missing "program not found" noindex, web manifest and `llms.txt` | Added |
| Low | Unused keywords meta tag | Removed |

Unsupported claims were also removed: an invented testimonial, usage statistics on the institutions page, and "thousands of students" wording.

## New pages and funnel

| Pages | Search intent | Next step offered |
|---|---|---|
| `/tools` and four calculators/checkers | "GPA calculator", "science GPA calculator", "what GPA do I need" | Save the courses in a free account |
| `/pathways` and eight pathway pages | "pre-med prerequisites", "PA school prerequisites" | Prerequisite checker, then signup |
| `/guides` and four guides | How-to questions | Related tool, then signup |
| `/faq` | Product and eligibility questions | Signup |

Courses entered in the free tools stay in the browser and can be imported after signup. Signup links carry `?from=<source>`, and `signup_completed` is pushed to `window.dataLayer`. **No analytics product is installed, so nothing is collected yet.**

## What to do next

1. Deploy, then confirm `/sitemap.xml` and `/robots.txt` return 200.
2. Verify the domain in Google Search Console and Bing Webmaster Tools, and submit the sitemap.
3. Install an analytics tool (and any consent notice it needs) so signup sources can be compared.
4. Have someone who knows admissions review the pathway and guide content. It is general guidance, written without checking each claim against a current source. Citing official sources and naming a reviewer would also strengthen trust.
5. Publish official programs. Each one becomes an indexable page with its own requirements.
6. After about four weeks of data, check Core Web Vitals and decide which pathways to expand from the queries that actually appear.
