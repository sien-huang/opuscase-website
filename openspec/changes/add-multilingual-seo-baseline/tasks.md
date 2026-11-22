# Tasks

Scope note: every file written by this change lives in the repository root, `src/`, `scripts/` or `js/`. `openspec/specs/` is **not** edited — the five deltas under `openspec/changes/add-multilingual-seo-baseline/specs/` are merged at archive time.

## 1. Build pipeline and page template

- [x] 1.1 Copy `index.html` to `src/index.html` and replace every text slot with a token (`{{t.*}}` for dictionary strings, `{{page.*}}` for lang/dir/path, `{{seo.*}}`, `{{hreflang}}`, `{{jsonld}}`, `{{langMenu}}`), leaving `data-i18n` attributes in place; verify with `grep -o '{{[A-Za-z0-9_.]*}}' src/index.html | sort -u` that the inventory matches the token table in `design.md` and that root `index.html` is untouched at this point.
- [x] 1.2 Write `scripts/build.mjs` to evaluate `js/i18n.js` in a `node:vm` sandbox, flatten each dictionary to dotted keys, substitute tokens in one pass, throw with the key name on an unknown token, and write the tree to `--out` (default the repository root) after every page renders; verify `node scripts/build.mjs --out "$TMPDIR/b1"` exits 0 and `grep -c '{{' "$TMPDIR/b1/index.html"` prints `0`.
- [x] 1.3 Render the five pages — `index.html`, `zh/index.html`, `es/index.html`, `ru/index.html`, `ar/index.html` — with `page.lang`, `page.dir` and `page.path`; verify `grep -h -o '<html lang="[a-z]*" dir="[a-z]*"' "$TMPDIR/b1/index.html" "$TMPDIR/b1"/{zh,es,ru,ar}/index.html` prints exactly `en ltr`, `zh ltr`, `es ltr`, `ru ltr`, `ar rtl`.
- [x] 1.4 Fill every section from the page's dictionary: 6 strength cards, 4 stat figures with suffix and label, 6 product cards (image, `alt`, title, text), 4 quality cards, about, contact and footer, including the 11 duplicated keys; verify with a Node check over `$TMPDIR/b1` that each of the five pages has 6/6/4/4 card and stat counts and that no element carrying `data-i18n` has empty text.
- [x] 1.5 Write `scripts/README.md` documenting `node scripts/build.mjs [--out DIR] [--template FILE]` and the exact output inventory; verify by running the documented command verbatim from the repository root and comparing the resulting file list with the documented one.

## 2. Per-language SEO data and document head

- [x] 2.1 Add `seo: { title, description }` to each of the five dictionaries in `js/i18n.js`, drafting the `es`, `ru` and `ar` strings (flagged in the change for human review); verify with a `node:vm` read that five titles are printed, all non-empty and all distinct.
- [x] 2.2 Emit `title`, `description`, the single English `keywords`, `link rel="canonical"`, the seven `og:` tags and the four `twitter:` tags from tokens, with `og:url` equal to the canonical and `og:image` the absolute `https://www.opuscase.com/images/hero-factory.png`; verify per page that `grep -c 'rel="canonical"'` is `1`, `grep -c 'property="og:'` is `7` and `grep -c 'name="twitter:'` is `4`.
- [x] 2.3 Emit the `{{hreflang}}` block — `en` → `/`, `zh` → `/zh/`, `es` → `/es/`, `ru` → `/ru/`, `ar` → `/ar/`, plus `x-default` → `/` — as absolute URLs; verify each page holds 6 alternates and that a Node comparison of the six lines across the five pages reports them identical.
- [x] 2.4 Emit the `{{jsonld}}` block with the `Organization` + `WebSite` `@graph` from `design.md`; verify by extracting each page's `application/ld+json` text and passing it to `JSON.parse`, then asserting one `Organization` node with telephone `+86 13926855116` and email `atf520@163.com` and one `WebSite` node.

## 3. Crawler files and deployment fallback

- [x] 3.1 Generate `robots.txt` with `User-agent: *`, `Allow: /` and `Sitemap: https://www.opuscase.com/sitemap.xml`; verify the three lines are present and `head -c 15 robots.txt` is not `<!DOCTYPE html>`.
- [x] 3.2 Generate `sitemap.xml` with exactly the five canonical `<loc>` URLs and no `<lastmod>`; verify `grep -c '<loc>' sitemap.xml` prints `5`, the file parses as XML (`xmllint --noout sitemap.xml`, or a Node regex check when `xmllint` is absent), and the five values equal the five canonicals.
- [x] 3.3 Emit the flat fallbacks `zh.html`, `es.html`, `ru.html`, `ar.html` as copies of the matching language page; verify `grep -o 'rel="canonical" href="[^"]*"' es.html` prints `rel="canonical" href="https://www.opuscase.com/es/"`.
- [x] 3.4 Emit `_redirects` with the four trailing-slash 301 rules and the four `200` rewrites to `<lang>/index.html`; verify all eight lines are present and in the order given in `design.md`.
- [x] 3.5 Add the post-deploy checklist to `scripts/README.md` and run it after deployment: `curl -sS -o /dev/null -w '%{http_code} %{content_type}\n'` over `/`, `/zh/`, `/es/`, `/ru/`, `/ar/`, `/robots.txt`, `/sitemap.xml`, then a manual Lighthouse SEO run per language page; verify the recorded output shows `text/plain` for `robots.txt`, `application/xml` for `sitemap.xml`, a distinct `<html lang>` per page, and a Lighthouse SEO score of at least 95 on every page.

## 4. Root-absolute asset URLs

- [x] 4.1 Rewrite `src/index.html` asset references to `/css/style.css`, `/js/i18n.js`, `/js/cloud.js`, `/js/main.js` and `/images/…` in every `src`, `href` and inline `url('…')`; verify `grep -nE '(src|href)="(css|js|images)/|url\(.(css|js|images)/' src/index.html` prints nothing.
- [x] 4.2 Rewrite the six `PRODUCT_IMGS` entries in `js/main.js:14-21` and the three per-language `hero[].img` values in `js/i18n.js` to `/images/…`; verify `grep -nE '"images/' js/main.js js/i18n.js` prints no `hero` or `PRODUCT_IMGS` line, and note that `productsSection.items[].img` values stay as they are because `js/main.js:123-124` overrides them with `PRODUCT_IMGS`.
- [x] 4.3 Confirm the generated pages carry no relative asset reference: verify `grep -cE '(src|href)="(css|js|images)/|url\(.(css|js|images)/' "$TMPDIR/b1"/index.html "$TMPDIR/b1"/{zh,es,ru,ar}/index.html` prints `0` for every file and `grep -c 'src="/images/' "$TMPDIR/b1/ar/index.html"` prints `7`.

## 5. URL-first language boot

- [x] 5.1 Replace `detectLang()` (js/main.js:25-35) with a path test that returns `zh`, `es`, `ru` or `ar` for `/^\/(zh|es|ru|ar)\//` and `en` otherwise, and remove the `localStorage`/`navigator` reads; verify in the browser on `/` with `localStorage.kecai_lang="zh"` and a `zh-CN` navigator that `document.documentElement.lang` is `en` and no redirect occurs.
- [x] 5.2 Change `t()` (js/main.js:53-56) to set `textContent` on every `document.querySelectorAll` match; verify in the browser on `/es/` that the footer contact person, phone and email lines are non-empty and that `document.querySelectorAll('[data-i18n]').length` equals the number of non-empty ones.
- [x] 5.3 Replace the two hardcoded titles at js/main.js:48-50 with `dict.seo.title`; verify `document.title` on `/ru/` equals the Russian title from `js/i18n.js` and differs from the English title on `/`.
- [x] 5.4 Keep writing `kecai_lang` when a language is applied and add a menu-link click listener that records the chosen code before navigation; verify in the browser that visiting `/ar/` leaves `localStorage.kecai_lang` as `ar` and that clicking `/zh/` in the menu lands on `/zh/` with `kecai_lang` set to `zh`.

## 6. Static language menu

- [x] 6.1 Emit `{{langMenu}}` as five `<li><a>` items with `href` `/`, `/zh/`, `/es/`, `/ru/`, `/ar/` and `class="active"` on the page's own language; verify `grep -o 'href="/\(zh/\|es/\|ru/\|ar/\)\?"' "$TMPDIR/b1/zh/index.html"` lists the five URLs once each and `grep -c 'href="#"' "$TMPDIR/b1/zh/index.html"` prints `0`.
- [x] 6.2 Replace `buildLanguageMenu()` (js/main.js:172-190) with `markActiveLang()`, which only aligns the `active` class with the page language, and replace the `preventDefault` + `setLang` click path with a listener that records the chosen code and lets navigation proceed; verify in the browser that clicking `/ar/` in the menu loads `/ar/` (address bar changes) and that the menu holds no listener calling `preventDefault`.
- [x] 6.3 Keep the toggle and outside-click handlers (js/main.js:281-293) working against the static markup; verify in the browser that the toggle opens and closes the dropdown and that clicking elsewhere on the document closes it.

## 7. Pre-rendered hero slides

- [x] 7.1 Fill the three slides from `hero[0..2]` — title, sub, button label and an inline `style="background-image:url('/images/…')"` on each `.hero-bg`; verify `grep -o "background-image:url('[^']*')" "$TMPDIR/b1/zh/index.html"` prints three distinct `/images/` URLs and `grep -c 'class="hero-title"></h1>' "$TMPDIR/b1/zh/index.html"` prints `0`.
- [x] 7.2 Confirm `showSlide`, `startHero` and `restartTimer` (js/main.js:196-225) are untouched and still drive the pre-rendered slides; verify in the browser on `/zh/?noanim=1` that slide 0 is active, that a dot click switches slides, and that the slide advances after six seconds with its own text and background.

## 8. Determinism and integration checks

- [x] 8.1 Build twice into two separate directories and compare: verify `node scripts/build.mjs --out "$TMPDIR/det-a" && node scripts/build.mjs --out "$TMPDIR/det-b" && diff -r "$TMPDIR/det-a" "$TMPDIR/det-b"` prints nothing and that `shasum -a 256` over the sorted file list matches for every file.
- [x] 8.2 Exercise the failure path: verify `cp src/index.html "$TMPDIR/bad.html" && printf '{{t.nope}}\n' >> "$TMPDIR/bad.html" && node scripts/build.mjs --template "$TMPDIR/bad.html" --out "$TMPDIR/bad"` exits non-zero, names `t.nope`, and leaves `$TMPDIR/bad` without an `index.html`.
- [x] 8.3 Run one integration assertion over the built tree: the nine page files (`index.html`, four `<lang>/index.html`, four `<lang>.html`) plus `robots.txt`, `sitemap.xml` and `_redirects` exist; no file contains `{{`; every page holds one canonical, six alternates, seven `og:`, four `twitter:` and one `application/ld+json`; and the section ids appear in the order `home`, `strengths`, `stats-band`, `products`, `quality`, `about`, `contact`. Verify the assertion script prints one `PASS` line per check and exits 0.
- [x] 8.4 Verify the change artifacts and the untouched baseline: `openspec validate add-multilingual-seo-baseline` prints `is valid`, and `openspec validate --specs` still reports `Totals: 7 passed, 0 failed` with no new files under `openspec/specs/`.

## Scenario verification

| Scenario | Task | Method | Expected evidence |
| --- | --- | --- | --- |
| Placeholders are empty in the raw markup | 1.1 | analysis | `src/index.html` holds `{{…}}` tokens and no language text in section slots |
| Cards are filled from the active dictionary | 1.4 | test | Node count check: 6 strength, 6 product, 4 quality, 4 stat per page, localized `alt` |
| Served markup already contains section text | 1.4 | command | `grep -c 'data-i18n="about-p1"></p>' "$TMPDIR/b1/zh/index.html"` → `0`; all six regions non-empty |
| Every data-i18n element is filled | 1.4 | test | Node check over 5 pages: every `data-i18n` element has non-empty text |
| Section anchors and order are unchanged | 8.3 | test | Assertion prints ids in order `home, strengths, stats-band, products, quality, about, contact` |
| Reapplying the page dictionary changes nothing | 5.1, 5.2 | manual | On `/es/`: `document.title`, `dir`, and visible text unchanged after boot |
| Subpath URL selects its language | 1.3, 5.1 | command | `grep` of `<html lang>` per page; browser on `/es/` shows `lang="es"` |
| Root URL stays English | 5.1 | manual | `/` with `kecai_lang=zh` and `zh-CN` navigator → `documentElement.lang === "en"` |
| Saved preference never overrides the URL | 5.1 | manual | `/ru/` with `kecai_lang=es` → Russian body text, no Spanish |
| No client-side redirect on first visit | 5.1 | manual | Address bar keeps the URL; no new history entry; language matches path |
| Switching to a non-Chinese language | 2.1, 5.3 | manual | On `/es/`: `lang="es"`, `dir="ltr"`, `#lang-current` = `Español`, title = Spanish title |
| Switching to Chinese | 2.1, 5.3 | command | `grep -o '<title>[^<]*</title>' "$TMPDIR/b1/zh/index.html"` → Chinese title |
| Every language has a distinct title | 2.1 | test | Node prints 5 titles; all non-empty and pairwise distinct |
| Direction follows the page language | 1.3 | command | `<html lang="ar" dir="rtl">` on `/ar/`, `ltr` on the other four |
| The chosen language is recorded locally | 5.4 | manual | `localStorage.kecai_lang === "ar"` after visiting `/ar/` |
| Menu lists all languages with the active one marked | 6.1 | command | 5 links in `ul#lang-menu`; `class="active"` only on the page's own language |
| Menu links target the language URLs | 6.1 | command | `href` values `/`, `/zh/`, `/es/`, `/ru/`, `/ar/`; `grep -c 'href="#"'` → `0` |
| Selecting a language closes the menu | 6.2 | manual | Click `/ar/` → navigation to `/ar/`, no open menu on arrival |
| Menu links are present in the served markup | 6.1 | command | `grep -c '<li><a href="/' "$TMPDIR/b1/index.html"` → `5` |
| Toggling and outside clicks | 6.3 | manual | Toggle adds/removes `open`; a document click removes it |
| Opening the language menu | 6.3 | manual | Toggle shows the menu; the click does not immediately close it |
| Closing on an outside click | 6.3 | manual | Click on body removes `open`; menu hidden |
| Closing when a language is chosen | 6.2 | manual | Menu selection navigates; destination page is in that language |
| Localized slide content on load | 7.2 | manual | `/zh/?noanim=1`: slide 0 active, timer running, Chinese text and background |
| Slides ship with text and background | 7.1 | command | Three distinct `background-image:url('/images/…')` values; no empty `.hero-title` |
| Backgrounds are root-absolute | 4.2, 4.3 | command | `grep -o "background-image:url('[^']*')"` and `src="/images/…"` all start with `/images/` |
| Runtime cycling still changes slides | 7.2 | manual | Dot click switches slide; auto-advance after six seconds |
| Root serves the English page | 1.3 | command | `/` → 200 HTML, `<html lang="en" dir="ltr">`, English hero heading |
| Each subpath serves its own language page | 1.3, 3.4 | command | Four pages with matching `lang`, distinct titles, `rtl` only on `/ar/` |
| Body text is present without scripts | 1.4 | command | Text present in the built files before any script runs |
| Canonical is self-referential | 2.2 | command | One canonical per page equal to `https://www.opuscase.com<path>` |
| Flat fallback copies consolidate to the directory URL | 3.3 | command | `es.html` canonical = `https://www.opuscase.com/es/` |
| Every page lists all five alternates and x-default | 2.3 | command | 6 `link[rel=alternate]` entries per page, `x-default` → `/` |
| Alternate sets are identical across pages | 2.3 | test | Node comparison of the six lines across 5 pages → identical |
| Open Graph metadata is complete | 2.2 | command | 7 `og:` tags; `og:url` = canonical; `og:title` = `<title>` |
| Twitter card metadata is complete | 2.2 | command | 4 `twitter:` tags; `twitter:card` = `summary_large_image` |
| Structured data parses and declares both entities | 2.4 | test | `JSON.parse` succeeds; `@graph` has `Organization` and `WebSite` |
| Organization contact details are present | 2.4 | test | `telephone` `+86 13926855116`, `email` `atf520@163.com`, `logo`, Shenzhen address |
| robots.txt is served as plain text with a sitemap pointer | 3.1, 3.5 | command | Local content lines; deployed `curl -w '%{content_type}'` → `text/plain` |
| sitemap.xml lists exactly the five canonical URLs | 3.2, 3.5 | command | `grep -c '<loc>'` → `5`; deployed content type `application/xml` |
| Crawler files are not answered with the homepage | 3.4, 3.5 | command | Deployed bodies differ from `/`; neither response is `text/html` |
| Assets resolve from the site root | 4.1, 4.3 | command | `grep -cE '(src\|href)="(css\|js\|images)/'` → `0` on every page |
| Subpath pages request the same root assets | 4.3 | demonstration | DevTools on `/ar/`: stylesheet, scripts and images all from `/…`, none under `/ar/` |
| Two consecutive builds are byte-identical | 8.1 | command | `diff -r` silent; per-file `shasum -a 256` equal across both trees |
| An unknown placeholder fails the build | 8.2 | command | Non-zero exit, `t.nope` named, no `index.html` written |

## Workflow follow-up

- Archive the change only after task 3.5 has recorded a passing post-deploy matrix on `https://www.opuscase.com`.
- If the host ignores `_redirects`, record the failure in the change and raise server-level routing as separate work before archiving.
- Merge the five deltas into `openspec/specs/` at archive time; this change does not edit that directory.
