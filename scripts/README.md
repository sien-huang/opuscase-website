# Build and image scripts

`scripts/build.mjs` is the dependency-free build step for this site. It reads
`src/index.html` (the template), `js/i18n.js` (the five dictionaries) and
`css/style.css` (inlined into every page's `<head>` as a `<style>` block, so
the served pages carry no render-blocking stylesheet link) and writes the
whole static output tree. `css/style.css` stays the single stylesheet source
of truth and is still deployed alongside the pages. It needs Node.js only —
there is no `package.json` and there are no third-party packages.

`scripts/optimize_images.py` is the image conversion step. It reads the source
PNGs in `images/` and writes WebP/AVIF variants plus the social preview PNG
into `images/opt/`. The source inventory is declared in `SOURCES` in the
script: adding a source PNG requires adding its name there, and a missing
declared source aborts the run before any variant is written. It needs python3
with Pillow (webp and avif enabled) — it does not use npm.

## Usage

```
node scripts/build.mjs [--out DIR] [--template FILE]
python3 scripts/optimize_images.py [--out DIR]
```

- `--out DIR` — directory to write the tree into. Defaults to the repository
  root.
- `--template FILE` — HTML template to render. Defaults to `src/index.html`.

A safe verification run, which does not touch the checked-in `index.html`:

```
node scripts/build.mjs --out "$TMPDIR/b1"
```

Omitting `--out` writes into the repository root and overwrites `index.html`
with the generated English page. That is the intended behaviour when
regenerating the deployable tree, but verification runs should always pass an
explicit `--out` directory.

`--template` exists so the failure path can be exercised against a throwaway
copy of the template instead of editing `src/index.html`.

## Image optimization

```
python3 scripts/optimize_images.py [--out DIR]
```

- `--out DIR` — directory to write into. Defaults to `images/`, so variants
  are written to `<out>/opt/` (`images/opt/` by default). Source PNGs are
  always read from `images/`.
- A safe verification run, which does not touch the committed `images/opt/`:

  ```
  python3 scripts/optimize_images.py --out "$TMPDIR/g1-img-a"
  ```

For every name listed in `SOURCES` it expects `images/<name>.png` and writes
`<name>-480.webp`, `<name>-960.webp`, `<name>-1536.webp` (WebP quality 80) and
`<name>-480.avif`, `<name>-960.avif`, `<name>-1536.avif` (AVIF quality 50).
Height follows the source aspect ratio; a source narrower than a target is
written at its native width under the same filename, so nothing is upscaled.
It also center-crops `images/hero-factory.png` to 1200:630 and saves
`images/opt/og-card.png`. Output is deterministic (no timestamps, EXIF, ICC,
comments or machine paths). A missing declared source aborts before any output
is written; any unreadable source or failed save aborts with
`<filename>: <reason>` on stderr before the next file is processed.

**Deployment is static hosting only.** The generated `images/opt/**` files,
`index.html`, the five `<lang>/index.html` pages, the flat `<lang>.html` files
and the crawler files are committed to the repository. Deployment uploads that
committed tree; it never runs `scripts/optimize_images.py` or
`scripts/build.mjs`. Regenerate the artifacts locally and commit them before
deploying.

## How it works

1. `js/i18n.js` is evaluated inside a `node:vm` sandbox and its top-level
   `const I18N` is captured, so the runtime dictionary file stays the single
   source of truth with no export change and no duplicated data.
2. Each dictionary is flattened to dotted keys (`nav.home`, `hero.0.title`,
   `productsSection.items.3.text`) and combined with `page.*`, `seo.*` and the
   block values to form one token context per language.
3. `{{name}}` tokens in the template are replaced in a single left-to-right
   pass. Values are HTML-escaped (`& < > "`), except the whole-block tokens
   `hreflang`, `jsonld`, `langMenu` and `inlineCss`, which are inserted
   verbatim. `inlineCss` is the complete `css/style.css` wrapped in one
   `<style>` block, identical on every page; the template's
   `{{inlineCss}}` replaces the former
   `<link rel="stylesheet" href="/css/style.css" />`.
4. A token with no value throws an error naming the key. Every page is
   rendered into memory before anything is written, so a failure leaves no
   half-written tree.
5. Output is deterministic: fixed file order, LF line endings, a trailing
   newline on every file, and no timestamps, random values or machine-specific
   paths.

## Output inventory (exact)

The command `node scripts/build.mjs --out DIR` creates exactly these twelve
files, and nothing else:

```
index.html
zh/index.html
es/index.html
ru/index.html
ar/index.html
zh.html
es.html
ru.html
ar.html
robots.txt
sitemap.xml
_redirects
```

`index.html` is the English page (`lang="en" dir="ltr"`, path `/`); each
`<lang>/index.html` is that language's page at `/<lang>/`, with `dir="rtl"`
only for Arabic. Each flat `<lang>.html` is a byte-identical copy of the
matching `<lang>/index.html` — including its canonical, which points at the
directory URL (`https://www.opuscase.com/<lang>/`) so the fallback consolidates
to `/<lang>/` rather than duplicating it.

`robots.txt` allows all crawling and points at `https://www.opuscase.com/sitemap.xml`.
`sitemap.xml` lists exactly the five canonical URLs with no `<lastmod>` (so
rebuilds stay byte-identical). `_redirects` carries the four trailing-slash
301 redirects followed by the four `200` rewrites to `<lang>/index.html`, in
that order — Netlify/Cloudflare Pages syntax.

## Post-deploy checklist

These checks must be run **after deploying the repository root** to
`https://www.opuscase.com`; they cannot be verified from a local build. Record
the output of each step in the change record.

1. Status and content-type matrix — run:

   ```
   curl -sS -o /dev/null -w '%{http_code} %{content_type}\n' \
     https://www.opuscase.com/ \
     https://www.opuscase.com/zh/ \
     https://www.opuscase.com/es/ \
     https://www.opuscase.com/ru/ \
     https://www.opuscase.com/ar/ \
     https://www.opuscase.com/robots.txt \
     https://www.opuscase.com/sitemap.xml
   ```

   Expected: all five pages return `200 text/html`; `/robots.txt` returns
   `text/plain`; `/sitemap.xml` returns `application/xml` (or `text/xml`).
   Neither crawler file may return the homepage HTML.

2. Distinct `<html lang>` per page — for each of the five page URLs, confirm
   the served HTML carries its own language: `en`, `zh`, `es`, `ru`, `ar`
   (`dir="rtl"` only on `/ar/`).

3. Routing — confirm `/zh/`, `/es/`, `/ru/`, `/ar/` serve their own language
   page rather than the English homepage; if `_redirects` was ignored, the
   host needs server-level routing (outside this build).

4. Manual Lighthouse SEO run on each of the five page URLs. Expected: an SEO
   score of **at least 95** on every page (Lighthouse is not installed here,
   so this is a human review item, not a build gate).

## Recorded post-deploy verification (2026-11-22)

Run against `https://www.opuscase.com` after the GitHub commit auto-deployed.

- `/`, `/zh/`, `/es/`, `/ru/`, `/ar/`, `/es.html` → `200 text/html`; each page
  carries its own `<html lang>` (`ar` is `dir="rtl"`), one self-referential
  canonical and six hreflang alternates. `/es.html` canonical is `/es/`.
- `/robots.txt` → `200 text/plain`, 69 bytes, with the sitemap pointer.
- `/sitemap.xml` → `200 application/xml`, 412 bytes, five `<loc>` values.
- Crawler files are not the homepage HTML (69 B and 412 B vs 25,397 B).
- Lighthouse SEO (13.6.0, headless Chrome): `/` = 100, `/zh/` = 100,
  `/es/` = 100, `/ru/` = 100, `/ar/` = 100.
