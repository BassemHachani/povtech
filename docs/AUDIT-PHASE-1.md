# POV Tech 1.0 — Phase 1: audit, plan and first changes

Date: 14 December 2026 · Repository: `BassemHachani/povtech` · Live site: https://bassemhachani.github.io/povtech/

This file answers section 25 of the "POV TECH 1.0" master prompt: technical audit, content inventory,
migration plan, folder structure, design-system notes and implementation plan. It was written after reading
the repository and building the site, not from the published pages alone.

## 1. What the site is today

POV Tech is **not** a set of hand-written HTML pages. It is already a small static site generator:

| Part | What it does |
|---|---|
| `content/` (JSON) | Articles (31), episodes (9), daily "Tech du jour" news (`content/flash/`), menu, contact settings, Turkish UI dictionary |
| `admin/` | Sveltia CMS (Decap-compatible) at `/admin/`, login with a GitHub token; edits `content/` |
| `build.mjs` (~1,000 lines) | Turns content + `src/` into `_site/`: home, news, investigations, GreenTech, Türkiye ↔ Africa, episodes, flash, partners, media kit, article pages, sitemap, hreflang, Turkish pass |
| `scripts/` | Covers drawn per language (`covers.mjs`), charts from data blocks (`charts.mjs`), Povi assistant index, Africa map index, one address per language for articles (`lang-pages.mjs`) |
| `src/` | Hand-designed pages (home, media, studio, gallery, legal), `site.css`, `site.js`, fonts, photos, audio, videos |
| `.github/workflows/pages.yml` | Builds and publishes to GitHub Pages on every push to `main` |
| `newsroom/` | Instructions and briefs for the scheduled newsroom agents (daily ticker, drafts, Facebook) |

Already working and worth keeping: four languages (AR, FR, EN, TR) with Arabic as the main language and RTL,
one URL per language for articles, Open Graph per language with covers drawn in each language, NewsArticle and
Organization structured data, sitemap, robots.txt, interactive Africa map, charts and stat cards inside articles,
audio summaries, share buttons (WhatsApp, Facebook, LinkedIn, X, Telegram, copy, native share), reading progress
bar, the "Tech du jour" ticker and the CMS.

## 2. Content inventory

- **Articles:** 31, all `published`, all with FR, AR, EN and TR title and text. 11 investigations (`section: enquete`),
  20 news / analysis / guides. By section: GreenTech 8, Telecoms 5, AI 4, Türkiye ↔ Africa 4, Fintech 3, Tech weekly 3,
  Auto 2, Mobility 2, Smart Devices 0. All signed "Rédaction POV Tech".
- **Episodes ("دقيقة Tech"):** 9 vertical videos; 6 MP4 files (2.7–3.4 MB each) stored in the repository.
- **Daily news:** 2 days in `content/flash/`.
- **CMS pages:** none yet.
- **Countries tagged** (map index): 22, led by Tunisia (26 stories), South Africa, Kenya, Morocco, Nigeria, Egypt.
- **Repository size:** about 32 MB packed; `src/assets/uploads` 23 MB (videos, covers), audio 6.5 MB.

## 3. Technical problems found

Ordered by impact.

1. **Section pages had no address per language.** Home, News, GreenTech, Türkiye ↔ Africa… existed once, in French,
   and switched language with JavaScript; hreflang pointed at `?lang=ar`, which serves the same French HTML.
   Search engines and link previews saw French. *Fixed in this change (see §6).*
2. **Article language pages carried all four texts.** `-ar.html` had a translated title in `<head>` but the body held
   the four language versions, hidden by CSS; the visible interface text was French until JavaScript ran.
   *Fixed: each language page now holds only its language, written server-side.*
3. **No search, no 404 page, no RSS.** *Fixed: Pagefind search (one index per language, Arabic included), a 404 page
   in four languages, one RSS feed per language.*
4. **Nothing checked a change before it went live.** Every push to `main` (the CMS, the daily agent) was published
   even if a content file was broken. *Fixed: `npm run check` runs before publishing; pull requests get a separate
   check workflow with a downloadable preview of the built site.*
5. **The build downloads photos from an outside site.** `scripts/covers.mjs` fetches cover photos at build time.
   If that site is slow or blocks GitHub, covers are drawn on a plain background (it happened 40 times in the test
   build here, where outside sites are blocked). *Recommended: store the chosen photos in the repository once.*
6. **Large media in Git.** Videos and audio are committed (≈30 MB and growing). GitHub Pages limits sites to 1 GB and
   warns on files over 50 MB. *Recommended: move videos to YouTube/Vimeo or Cloudflare R2/Stream, keep only links.*
7. **Category and country pages are filters, not pages.** `actualites.html?v=ai` filters in the browser; there is no
   indexable page per category or country with its own title and description.
8. **Newsletter and contact are not real integrations.** The newsletter form opens an e-mail draft (`mailto:`); the
   contact form opens WhatsApp. There is no double opt-in, no segmentation, no unsubscribe. Needs a Brevo account.
9. **Missing translations are filled silently.** The build falls back (AR → FR, TR → EN) and still creates a page in
   that language. Today all articles are translated, so no fake page exists, but nothing prevents one.
   *Partly addressed: `npm run check` warns about it; RSS feeds list only real translations.*
10. **The plain article address duplicates the French one.** `article.html` and `article-fr.html` hold the same text
    and both declare themselves canonical. Low risk (hreflang links them), worth cleaning in phase 11.
11. **First paint in the wrong language.** Plain pages are French HTML, then switch to Arabic (the default) with
    JavaScript: a flash of French and a left-to-right → right-to-left jump. The new `/ar/…` pages do not have this.
12. **Personal contact details are public.** Personal e-mail and phone are in `content/settings/site.json`, the footer
    and the media kit. Consider a newsroom address (e.g. on the future domain).
13. **Leftovers.** `netlify.toml` (the site left Netlify), canonical URLs in `src/` still written for
    `povtech.netlify.app` (replaced at build), a `pages.yml` line in `.gitignore`. Harmless, confusing.
14. **Not measured yet:** Lighthouse scores, Core Web Vitals, contrast audit, screen-reader test. No dark/light
    toggle (the site is dark only), no adjustable text size, no bookmarks / recently viewed.
15. **Agents publish to production.** The daily "Tech du jour" agent commits straight to `main`. That is a decision
    already taken; the new check step now protects it from broken files.

## 4. Why not rebuild in Astro now

The master prompt asks for Astro + TypeScript + Pages CMS. The current generator already delivers most of what
Astro would bring (static output, components as functions, JSON content, CMS, Actions deploy). A rewrite would:

- touch every page and every URL already shared on Facebook and indexed;
- break the scheduled newsroom agents, which write JSON in today's format;
- take several weeks before giving readers anything new.

**Recommendation:** keep the current generator through phases 2–10 and improve it in place (this change shows the
pattern), then decide on Astro in phase 11 with a clear URL map. If Astro is chosen later, `content/*.json` maps
directly to Astro content collections, so no editorial work is lost. Pages CMS can replace Sveltia at any time; it
reads the same files.

## 5. Plan

### URL structure (target)

| Page | Address |
|---|---|
| Home | `/ar/` `/fr/` `/en/` `/tr/` (done) — `/` stays as language picker (x-default) |
| Sections | `/ar/actualites.html` … (done) |
| Articles | `/articles/<slug>-ar.html` … (existing, kept: these are the shared links) |
| Search | `/ar/recherche.html` … (done) |
| Categories | `/ar/rubrique/<vertical>.html` (phase 6) |
| Countries | `/ar/pays/<code>.html` (phase 6) |
| Feeds | `/ar/feed.xml` … (done), `/feed.xml` = Arabic |

No existing address is removed, so no redirect is needed so far.

### Folder structure (target, close to today)

```
content/   articles/ episodes/ flash/ pages/ settings/ + data/ (POV Data, phase 8) authors/ countries/
src/       hand-designed pages, assets/ (css, js, fonts, logo, photos)
scripts/   build steps (covers, charts, i18n, lang-pages, lang-sections, map, povi, check)
admin/     CMS
newsroom/  agent instructions and briefs
docs/      audits and decisions
.github/workflows/  pages.yml (publish), check.yml (pull requests)
```

### Design system

The brand already has tokens in `site.css` (`--night #0b132b`, `--night2`, `--ink`, `--lime #d8ff48`,
`--cyan #55e3eb`, `--teal-ink`, `--paper`, `--mist`, `--line`, `--radius 22px`, `--max 1160px`) and fonts
(Inter / Inter Display, IBM Plex Sans Arabic). Next step (phase 2): name the type scale, spacing and breakpoints as
variables, add a light theme for long reading, and use logical CSS properties everywhere for RTL.

### Implementation sequence

| Phase | Work | Needs from Bassem |
|---|---|---|
| 1 ✅ | Audit, language addresses, search, 404, RSS, checks | Review and merge |
| 2 | Design tokens, light reading theme, text size, contrast | Approve direction |
| 5–6 | Category and country landing pages, author page, correction history on articles | — |
| 7 | Bookmarks and "recently read" (local only), print layout | — |
| 8 | POV Data section: datasets as JSON with source, period, unit, method | Datasets to publish |
| 9 | Podcast RSS when the first episode exists; videos moved off Git | YouTube / Vimeo / R2 account |
| 10 | Brevo newsletter (double opt-in), contact forms (Formspree or Cloudflare Worker) | Brevo account, form service |
| 11 | Custom domain via Cloudflare, URL clean-up, Astro decision | Domain |
| 12 | Lighthouse, accessibility and RTL tests on phones | — |

## 6. What this change does

- `scripts/i18n.mjs` — writes a page in a given language server-side (the same rules as `site.js`).
- `scripts/lang-pages.mjs` — article language pages now hold only their language and are prepared for search
  (section, type, date, cover).
- `scripts/lang-sections.mjs` — `/ar/ /fr/ /en/ /tr/` versions of the home and 10 section pages with their own
  title, description, canonical and reciprocal hreflang; search page; 404 page; RSS feeds; sitemap entries.
- `src/assets/site.js` — on a language page, the language buttons open the other language's address.
- `content/settings/menu.json` — "Search" menu item; Turkish label for "Home".
- `package.json` — Pagefind added; `npm run check`.
- `scripts/check.mjs` + workflows — checks before publishing and on pull requests.

Tested on a local copy served under `/povtech/`: 219 pages, 0 broken internal links; Arabic, French and Turkish
pages open in their language and direction with no console errors at 390 px and 1440 px; Arabic search finds
results (e.g. «الطاقة» matches «الطاقات»); language buttons move between addresses; 404 page renders at a deep
missing address. Not yet tested on the live GitHub Pages host.
