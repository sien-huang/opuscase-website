# Proposal

## Why

The live site at `https://www.opuscase.com` is one English HTML page whose text is injected by JavaScript, and it carries no SEO tags at all. Five languages share one URL, so a crawler can only ever see one English document. Measured today: `curl -s https://www.opuscase.com/` returns 17,166 bytes of HTML with zero `canonical`, `hreflang`, Open Graph, Twitter Card or JSON-LD tags, and `/robots.txt`, `/sitemap.xml` and `/es/` all return that same 17,166-byte English homepage. Every later optimisation (product pages, analytics, image performance) sits on top of this foundation, so the multilingual indexable layer has to come first.

## What Changes

- Serve five independent static pages — `/` (en), `/zh/`, `/es/`, `/ru/`, `/ar/` — each pre-rendered from the existing `I18N` dictionaries by a single dependency-free Node script. `src/index.html` becomes the template; the root `index.html` becomes generated output.
- Emit a complete document head per page: unique title and description, self-referential canonical, five hreflang alternates plus `x-default`, Open Graph and Twitter Card metadata, and Organization + WebSite JSON-LD.
- Publish `robots.txt` (plain text, sitemap pointer) and `sitemap.xml` (five canonical URLs) at the site root, plus `_redirects` and flat `<lang>.html` fallbacks so the host's catch-all cannot swallow the new URLs.
- Rewrite every asset reference to a root-absolute path (`/css/`, `/js/`, `/images/`) so pages served from `/ar/` resolve the same stylesheet, scripts and images.
- **BREAKING**: choosing a language becomes navigation instead of an in-place text swap. The menu links to the five URLs, the initial language comes from the URL path only, and a saved `kecai_lang` value or the navigator language no longer changes the page a visitor lands on.
- Pre-render the hero text and backgrounds, and fix `t()` so it fills every matching element — the eleven duplicated `data-i18n` keys (the footer contact fields among them) render empty today.

## Capabilities

### New Capabilities

- `seo-and-discovery`: how the five language pages become independently indexable — one static page per language URL, self-referential canonicals, the hreflang matrix, social preview metadata, Organization/WebSite structured data, the crawler files at the site root, root-absolute asset URLs, and a reproducible build.

### Modified Capabilities

- `company-showcase-page`: section content is served pre-filled instead of being populated at runtime.
- `multilingual-content`: initial language comes from the URL, each language carries its own title, and the menu links to language URLs.
- `site-navigation`: choosing a language in the dropdown navigates to that language's page.
- `hero-slideshow`: slide text and backgrounds are written into the served markup while runtime cycling is unchanged.

## Impact

- Code: `index.html` (becomes generated), new `src/index.html` template, new `scripts/build.mjs` and `scripts/README.md`, generated `zh/`, `es/`, `ru/`, `ar/` page directories, generated `robots.txt`, `sitemap.xml`, `_redirects` and `zh.html`/`es.html`/`ru.html`/`ar.html`, edits to `js/i18n.js` (per-language `seo` block, absolute hero image paths) and `js/main.js` (URL-first boot, `t()` over all matches, title from the dictionary, static menu marking).
- No CSS change, no new dependency, no bundler, no change to `css/style.css`, `js/cloud.js` or the inquiry form.
- Untouched capabilities: `inquiry-submission`, `responsive-layout`, `scroll-driven-animations`.
- `openspec/specs/` is not edited by this change; the four deltas and the new `seo-and-discovery` delta are merged at archive time.

## Risk review

- **Non-functional behavior — Applicable.** The build must stay a single dependency-free Node script and must be reproducible: two runs over the same inputs produce byte-identical output (no timestamps, no random values, no machine paths, no `lastmod`). Acceptance: scenario `Two consecutive builds are byte-identical` in `seo-and-discovery`.
- **Security and privacy — Out of scope.** The change adds no cookies, no analytics, no new third-party requests and no user data flow; the existing cloud SDK and inquiry form are untouched, so no new security or privacy surface is introduced.
- **Compatibility and migration — Applicable.** Two constraints: (a) every language page must keep the anchor ids `home`, `strengths`, `products`, `quality`, `about`, `contact` in their current order so the header, footer and CTA fragments keep working; (b) the host currently answers every unknown path with the English homepage (measured: `/es/`, `/robots.txt`, `/sitemap.xml` all return 17,166 bytes of HTML), so the build must also emit `_redirects` and flat `<lang>.html` fallbacks and the change must carry a post-deploy check that each new URL returns its own page and that `robots.txt`/`sitemap.xml` are no longer served as HTML. Acceptance: scenarios `Section anchors and order are unchanged`, `Crawler files are not answered with the homepage`, and `Flat fallback copies consolidate to the directory URL`.
- **Concurrency — Out of scope.** The build is a single sequential process writing one output tree, and no runtime shared state is added; the existing six-second slideshow timer is unchanged.
- **Observability — Applicable.** No analytics or monitoring is added, so the only signal is a documented post-deploy check: a `curl` matrix over the five pages, `robots.txt` and `sitemap.xml` (status, content-type, `<html lang>`, canonical), plus a manual Lighthouse SEO run that must score 95 or higher. That Lighthouse run is a post-deploy human review item and is explicitly not a build gate, because Lighthouse is not installed on this machine. Acceptance: the post-deploy task in `tasks.md` and scenario `robots.txt is served as plain text with a sitemap pointer`.
- **Accessibility — Applicable.** Each page's `<html lang>` and `dir` must match the language of its text, with `dir="rtl"` on `/ar/` and `dir="ltr"` on the other four, and the language menu must remain a labelled button with five real links. Acceptance: scenarios `Direction follows the page language` and `Menu links target the language URLs`.

## Assumptions

ASSUMPTION: 规范源 = https://www.opuscase.com（https + www）；apex opuscase.com 也返回 200，属重复内容，靠 canonical 归并，本期不做 301。
ASSUMPTION: 构建以现有 index.html 为模板（迁至 src/index.html），输出根 index.html + zh/es/ru/ar/index.html + robots.txt + sitemap.xml；部署根目录不变。
ASSUMPTION: og:image 复用 https://www.opuscase.com/images/hero-factory.png（线上实测存在，2.39MB）；图片瘦身属 image-performance change，本期不改图。
ASSUMPTION: es/ru/ar 的 title/description 由我出草稿，待人工校对；本 change 不承诺翻译质量。
ASSUMPTION: meta keywords 保留单份英文，不逐语言翻译（Google 已忽略该标签）。
ASSUMPTION: 结构化数据仅 Organization + WebSite，不含 Product/FAQ（站点无产品页、无 FAQ 区）。
ASSUMPTION: 首访不做 JS 语言重定向；语言只由 URL 决定，localStorage 仅用于记住用户上次手动选择。

No risk was dismissed during the grill: each of the five raised risks was adopted either as a constraint or as a fallback artifact, so this change carries no `REJECTED-RISK` entry.
