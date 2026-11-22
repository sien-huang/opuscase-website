# Design

## Context

See `proposal.md` for motivation. The constraints that shape this design:

- The site is a static tree with no `package.json`, no bundler and no build step; Node v25.9.0 is the only toolchain available. Exactly one lightweight Node script is allowed.
- `index.html:2` hardcodes `lang="en" dir="ltr"`, and `index.html:3-11` holds only charset, viewport, an English title, an English description, English keywords, a relative `css/style.css` link and an inline SVG favicon. There is no canonical, no `hreflang`, no `og:`, no `twitter:`, no JSON-LD.
- All localizable text already lives in `js/i18n.js:7-500` as a classic script holding `const I18N`, with five dictionaries in the order zh, en, es, ru, ar. 48 unique `data-i18n` keys appear 59 times in `index.html`; 11 keys appear twice.
- The deployed host answers every unknown path with the English homepage: `curl -s https://www.opuscase.com/es/`, `/robots.txt` and `/sitemap.xml` each return the same 17,166-byte HTML.
- `images/` is absent locally but present in production (`hero-factory.png` = 2,394,027 bytes), so the build must never read or copy image files.

## Goals / Non-Goals

**Goals**

- Five pre-rendered language pages whose served HTML already carries the localized text, `<html lang dir>`, per-language title/description, canonical, hreflang matrix, social metadata and JSON-LD.
- Crawler files at the site root that are real files, not the homepage.
- One deterministic, dependency-free build command.
- Runtime behaviour stays coherent with the pre-rendered output: boot applies the URL's language idempotently, the menu navigates, the slideshow still cycles.

**Non-Goals**

- Image format/size work (PNG→WebP, `srcset`), product or category pages, analytics, blog, visual redesign, apex→`www` redirect, translation quality.
- Making the language dropdown openable without JavaScript; the links are present in the markup, but the dropdown needs the existing toggle.
- Sitemap-level hreflang alternates (the matrix lives in each page's head only).
- Structured data beyond `Organization` and `WebSite`.

## Decisions

### 1. URL strategy: one directory per language, English at the root

`/` serves `en`; `/zh/`, `/es/`, `/ru/`, `/ar/` serve the other four. Every URL ends in a trailing slash and the canonical for each page is the absolute form of that URL on `https://www.opuscase.com`.

Alternatives considered: a `?lang=` query parameter (invisible to crawlers, no separate URL to index) and a `/en/` directory for English (would change the URL of the page that already ranks and would break existing links). Both rejected.

Language codes are bare (`en`, `zh`, `es`, `ru`, `ar`) rather than region-qualified (`zh-CN`, `es-ES`): each language has exactly one page, and a region code would promise a regional variant that does not exist.

### 2. Build pipeline: one Node script, dictionaries read through `node:vm`

`node scripts/build.mjs [--out <dir>] [--template <file>]`:

1. Reads `src/index.html` (default template) and `js/i18n.js`.
2. Evaluates `js/i18n.js` inside `node:vm.runInNewContext` with an empty sandbox, capturing the `const I18N` binding, so the runtime dictionary file stays the single source of truth with no export change and no duplicated data.
3. Flattens each dictionary into dotted keys (`nav.home`, `hero.0.title`, `productsSection.items.3.text`) and builds one page context per language.
4. Substitutes tokens in the template and writes the whole tree to `--out` (default the repository root).

Alternatives considered: converting `js/i18n.js` into JSON plus a generated classic script (two files that can drift, and the runtime file becomes build output); regex-patching the existing `data-i18n` elements at build time (cannot address the six product cards, four quality cards, six strength cards and four stats, which carry no `data-i18n` attribute and are filled by index). Both rejected.

`--template` exists so the failure path in the determinism requirement can be exercised against a throwaway copy instead of editing `src/index.html`.

### 3. Template tokens

`src/index.html` is today's `index.html` with each text slot replaced by a token. Grammar: `{{name}}` where `name` is a dotted path.

| Token | Source |
| --- | --- |
| `{{page.lang}}`, `{{page.dir}}` | language table (`dir` from the dictionary) |
| `{{page.path}}`, `{{page.siteUrl}}` | language table (`/zh/`, `https://www.opuscase.com`) |
| `{{seo.title}}`, `{{seo.description}}` | `I18N[lang].seo` |
| `{{seo.keywords}}` | one English keyword string, identical on every page |
| `{{seo.canonical}}`, `{{seo.ogLocale}}`, `{{seo.image}}` | derived from `page.siteUrl` + `page.path` and a fixed locale table |
| `{{hreflang}}` | the six-line alternate block |
| `{{jsonld}}` | the `<script type="application/ld+json">` block |
| `{{langMenu}}` | the five `<li><a>` items with `active` on the current one |
| `{{t.<path>}}` | flattened dictionary value |

Rules: a single left-to-right pass over `{{…}}`; a token with no value throws and names the key; substituted text is HTML-escaped for `& < > "`; the whole output is assembled in memory and written only after every page renders, so a failed build leaves no half-written tree.

`data-i18n` attributes stay in the output. They are what the runtime `applyTexts` targets, so the pre-rendered text and the runtime text come from the same keys.

### 4. Per-language `seo` block lives with the dictionaries

Each dictionary in `js/i18n.js` gains `seo: { title, description }` next to `dir` and `langName`. The build reads it through the same `vm` evaluation the runtime uses, and `setLang` sets `document.title` from it, so the static head and the runtime title cannot disagree.

Alternative considered: a separate `src/seo.json` — a second home for localized strings, which is exactly the drift this change is trying to remove. Rejected.

`meta keywords` stays one English string on all five pages; Google ignores the tag, and translating it adds review burden with no effect.

### 5. Head composition, identical order on every page

```
charset, viewport, title, description, keywords, robots
link rel=canonical
link rel=alternate hreflang x6 (en, zh, es, ru, ar, x-default)
og:type, og:site_name, og:title, og:description, og:url, og:image, og:locale
twitter:card, twitter:title, twitter:description, twitter:image
link rel=stylesheet href=/css/style.css
link rel=icon (existing data URI)
script type=application/ld+json
```

`og:url` is the canonical, `og:title` the page title, `og:image` the absolute `https://www.opuscase.com/images/hero-factory.png` (measured 2,394,027 bytes, `image/png`). `og:locale` uses `en_US`, `zh_CN`, `es_ES`, `ru_RU`, `ar_AR`. No `twitter:site` is emitted because no account handle exists.

JSON-LD shape (one `@graph`, fixed key order, `JSON.stringify` with two-space indent):

```
{ "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": "https://www.opuscase.com/#organization",
      "name": "Shenzhen Kecai Industrial Co., Ltd.",
      "alternateName": ["KECAI Packaging", "深圳市柯彩实业有限公司"],
      "url": "https://www.opuscase.com/",
      "logo": "https://www.opuscase.com/images/hero-factory.png",
      "telephone": "+86 13926855116",
      "email": "atf520@163.com",
      "address": { "@type": "PostalAddress",
        "streetAddress": "亚钢 1 号 2 栋 301, 平湖镇",
        "addressLocality": "Shenzhen",
        "addressRegion": "Guangdong",
        "addressCountry": "CN" } },
    { "@type": "WebSite", "@id": "https://www.opuscase.com/#website",
      "name": "KECAI Packaging",
      "url": "https://www.opuscase.com/",
      "inLanguage": "<page language>" } ] }
```

The `Organization` node is identical on all five pages; only `WebSite.inLanguage` varies. Names and addresses are not translated, so the entity resolves to one company across languages.

### 6. Language menu becomes markup, not runtime output

`{{langMenu}}` writes the five links with `href` `/`, `/zh/`, `/es/`, `/ru/`, `/ar/` and `class="active"` on the current one. `buildLanguageMenu()` (js/main.js:172-190) is replaced by `markActiveLang()`, which only ensures the `active` class matches the page language; the `preventDefault` + `setLang` click path is removed, and a click listener writes `kecai_lang` and lets the navigation proceed. The toggle and outside-click handlers (js/main.js:281-293) are untouched.

Consequence: the menu links live inside a `display:none` dropdown, so they are crawlable but not visible until the toggle opens them. Accepted — the hreflang matrix and the sitemap carry the cross-language signal, and the menu stays a dropdown.

### 7. Boot reads the URL, fills every match, and writes the dictionary's title

- `detectLang()` becomes path-based: `/^\/(zh|es|ru|ar)\//` → that code, else `en`. No `localStorage` read, no `navigator` read, no `location.replace`.
- `t(sel, text)` switches from `document.querySelector` to `querySelectorAll` and sets `textContent` on every match, which fixes the eleven duplicated keys.
- `setLang` keeps writing `kecai_lang`, keeps setting `lang`/`dir` and `#lang-current`, and sets `document.title` to `dict.seo.title` instead of the two hardcoded titles at js/main.js:48-50.

The result is idempotent: applying the page's own dictionary changes nothing visible.

### 8. Hero slides are pre-rendered, the slideshow is unchanged

`{{t.hero.N.title}}`, `{{t.hero.N.sub}}`, `{{t.hero.N.btn}}` fill the three slides, and `{{t.hero.N.img}}` becomes an inline `style="background-image:url('/images/…')"` on each `.hero-bg`. `applyTexts` keeps writing the same values at boot (harmless), `showSlide`/`startHero`/`restartTimer` are untouched, so dot clicks and the six-second cycle behave exactly as today.

Stats are pre-rendered at their final values (`18`, `5000`, `2000`, `100`) while keeping `data-target`; `animateCounters` still counts up from zero when the band scrolls into view, and `?noanim=1` still renders the final values immediately.

### 9. Deployment fallback: real files plus declarative routing

The build writes `robots.txt`, `sitemap.xml`, `_redirects` and four flat copies `zh.html`, `es.html`, `ru.html`, `ar.html`. The flat copies are byte-identical to the corresponding `index.html` (same absolute asset URLs, canonical still pointing at the directory URL), so if the host can serve a file but not a nested directory, `/es.html` is still a Spanish page that consolidates to `/es/`.

`_redirects` (Netlify/Cloudflare Pages syntax) carries, in order: `/zh /zh/ 301`, `/es /es/ 301`, `/ru /ru/ 301`, `/ar /ar/ 301`, then `/zh/ /zh/index.html 200`, `/es/ /es/index.html 200`, `/ru/ /ru/index.html 200`, `/ar/ /ar/index.html 200`.

Whether the host honours `_redirects` before its catch-all is **UNVERIFIED** — it cannot be tested from this machine, and the catch-all currently wins for `/es/`. The post-deploy curl matrix in `tasks.md` is what decides it; if the rules are ignored, the host needs server-level configuration, which is outside this change.

### 10. Determinism

No `Date`, no `Math.random`, no `toLocaleString`, no environment paths in output, LF line endings, a trailing newline on every file, fixed JSON key order, a fixed file write order, and no `<lastmod>` in `sitemap.xml` (a build date would make every build differ). The only inputs are `src/index.html`, `js/i18n.js` and the constants in `scripts/build.mjs`.

### 11. Delta merge keys

`openspec validate` (and archive) require a `## MODIFIED Requirements` block to carry the baseline header verbatim and to keep every baseline scenario name; a rename-plus-modify of the same requirement is rejected outright. This change therefore:

- copies the baseline headers `Runtime-populated section content`, `Applying a language document-wide`, `Language menu behavior`, `The language dropdown opens, closes on outside click, and closes on selection` and `Slide content and background come from localized data` verbatim;
- keeps every baseline scenario name, rewriting only the WHEN/THEN bodies that changed;
- removes `Initial language detection` under `## REMOVED Requirements` and adds `Initial language comes from the URL path`, because its two baseline scenarios (`Saved preference wins`, `Browser fallback and default`) assert the rule this change reverses and cannot be kept truthfully.

`openspec/specs/` is not edited by this change; the deltas are merged at archive time.

## Files to touch

| Path | Action |
| --- | --- |
| `src/index.html` | new — template migrated from `index.html` |
| `index.html` | generated — overwritten by the build |
| `zh/index.html`, `es/index.html`, `ru/index.html`, `ar/index.html` | generated |
| `zh.html`, `es.html`, `ru.html`, `ar.html` | generated — flat fallbacks |
| `robots.txt`, `sitemap.xml`, `_redirects` | generated |
| `scripts/build.mjs` | new — the whole build |
| `scripts/README.md` | new — build usage and the post-deploy checklist |
| `js/i18n.js` | edited — `seo` block per language, hero `img` paths root-absolute |
| `js/main.js` | edited — path-based boot, `t()` over all matches, title from `dict.seo.title`, static menu marking |

Not touched: `css/style.css`, `js/cloud.js`, the inquiry form, `openspec/specs/**`.

## Risks / Trade-offs

- **Host catch-all swallows the new URLs** → `_redirects` plus flat `<lang>.html` copies, and a post-deploy curl matrix that fails loudly; server configuration is the fallback if the rules are ignored.
- **Duplicate content between `/es/` and `/es.html`** → canonical on the flat copy points at `/es/`, and the flat copies are not linked or listed in the sitemap.
- **Language menu links are inside a closed dropdown** → crawlable and present without scripts, but not visible; accepted because hreflang and the sitemap carry the discovery signal.
- **Returning visitors are no longer auto-switched to their saved language** → deliberate, per the no-redirect constraint; `kecai_lang` still records the last choice.
- **Stats show their final value in HTML, then animate from zero when scrolled into view** → the brief reset is the price of serving meaningful numbers to crawlers and to visitors without scripts.
- **The footer year stays runtime-only** → `#year` is empty in the served HTML; prerendering it would break build determinism.
- **`og:image` is a 2.39 MB PNG** → social previews load slowly; shrinking it belongs to the image-performance change.
- **`sitemap.xml` carries no `<lastmod>`** → crawlers get no freshness signal, traded for byte-identical rebuilds.

## Migration Plan

1. Move `index.html` to `src/index.html`, replace the text slots with tokens (root `index.html` is regenerated in the next step).
2. Add `scripts/build.mjs`, run `node scripts/build.mjs`, and confirm the tree it writes.
3. Deploy the repository root as before; no hosting configuration changes are required to start.
4. Run the post-deploy curl matrix. If `/zh/`, `/es/`, `/ru/` or `/ar/` still return the English homepage, or `robots.txt`/`sitemap.xml` still return HTML, apply the `_redirects` rules at the host (or ask for server-level routing) and re-run the matrix.
5. Rollback: restore the previous `index.html` and delete the generated `zh/`, `es/`, `ru/`, `ar/` directories, the four flat `<lang>.html` files, `robots.txt`, `sitemap.xml` and `_redirects`. No data or user state is involved.
