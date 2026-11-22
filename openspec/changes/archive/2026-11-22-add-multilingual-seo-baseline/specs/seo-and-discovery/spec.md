# Search and Social Discovery

## Purpose

Makes the five language pages of the KECAI Packaging site independently discoverable: each page declares its own canonical URL, the full hreflang matrix, social preview metadata and Organization/WebSite structured data, and the site root publishes `robots.txt` and `sitemap.xml` so a crawler can reach every language without executing scripts.

## ADDED Requirements

### Requirement: Five indexable language pages

The system SHALL serve a static HTML page for each of the five languages at `/` (en), `/zh/`, `/es/`, `/ru/` and `/ar/`, each carrying the matching `lang` and `dir` attributes on its `<html>` element and body text in that language that is readable without scripts.

Evidence: index.html:2 (hardcoded `lang="en" dir="ltr"`); measured `curl -s https://www.opuscase.com/es/` → 200, 17,166 bytes identical to `/`; planned scripts/build.mjs.

#### Scenario: Root serves the English page

- WHEN `https://www.opuscase.com/` is fetched
- THEN the response is `200` with content type `text/html`, the `<html>` element carries `lang="en" dir="ltr"`, and the body contains the English hero heading

#### Scenario: Each subpath serves its own language page

- WHEN `/zh/`, `/es/`, `/ru/` and `/ar/` are fetched
- THEN each returns `200` HTML whose `<html lang>` equals its path code, whose `<title>` differs from the English title, and whose `dir` is `rtl` for `/ar/` and `ltr` for the other three

#### Scenario: Body text is present without scripts

- WHEN a page is fetched with scripts disabled
- THEN the strengths, products, quality, about, contact and footer regions already contain text in the page's language

### Requirement: Self-referential canonical URL

The system SHALL emit exactly one `<link rel="canonical">` per page whose `href` is that page's own absolute URL on `https://www.opuscase.com`, ending in a trailing slash, so that `/` canonicalizes to `https://www.opuscase.com/`.

Evidence: index.html:3-11 (no canonical link today); measured: zero `rel="canonical"` occurrences in the served homepage.

#### Scenario: Canonical is self-referential

- WHEN each of the five pages is fetched
- THEN it holds exactly one canonical link and its `href` equals `https://www.opuscase.com` followed by that page's path (`/`, `/zh/`, `/es/`, `/ru/`, `/ar/`)

#### Scenario: Flat fallback copies consolidate to the directory URL

- WHEN `/es.html` is fetched
- THEN its canonical link points at `https://www.opuscase.com/es/` and not at itself

### Requirement: Complete hreflang alternate matrix

The system SHALL emit on every page five `<link rel="alternate" hreflang>` entries — `en` → `/`, `zh` → `/zh/`, `es` → `/es/`, `ru` → `/ru/`, `ar` → `/ar/` — plus one `x-default` entry pointing at `/`, all as absolute `https://www.opuscase.com` URLs and identical on all five pages.

Evidence: index.html:3-11 (no alternate links today); measured: zero `hreflang` occurrences in the served homepage.

#### Scenario: Every page lists all five alternates and x-default

- WHEN any of the five pages is fetched
- THEN it holds five `link[rel="alternate"][hreflang]` entries covering `en`, `zh`, `es`, `ru` and `ar`, plus one `hreflang="x-default"` entry pointing at `https://www.opuscase.com/`

#### Scenario: Alternate sets are identical across pages

- WHEN the alternate link block is extracted from all five pages and compared
- THEN the blocks are identical in content and order, so every page points at the same five URLs

### Requirement: Open Graph and Twitter Card metadata

The system SHALL emit Open Graph tags (`og:type`, `og:site_name`, `og:title`, `og:description`, `og:url`, `og:image`, `og:locale`) and Twitter Card tags (`twitter:card`, `twitter:title`, `twitter:description`, `twitter:image`) on every page, with `og:url` equal to the page canonical and `og:title` equal to the page title.

Evidence: index.html:3-11 (no `og:` or `twitter:` tags today); measured `curl -sI https://www.opuscase.com/images/hero-factory.png` → 200, `image/png`, 2394027 bytes.

#### Scenario: Open Graph metadata is complete

- WHEN a page is fetched
- THEN it carries all seven `og:` tags, `og:url` equals its canonical `href`, `og:title` equals its `<title>` text, and `og:image` is an absolute `https://www.opuscase.com/images/` URL

#### Scenario: Twitter card metadata is complete

- WHEN a page is fetched
- THEN it carries `twitter:card` with value `summary_large_image`, plus `twitter:title`, `twitter:description` and an absolute `twitter:image` URL

### Requirement: Organization and WebSite structured data

The system SHALL embed one `<script type="application/ld+json">` per page holding a `@graph` with an `Organization` node (name, url, logo, telephone, email, postal address) and a `WebSite` node (name, url, `inLanguage`), and the script's text SHALL parse with `JSON.parse` without error.

Evidence: index.html:3-11 (no JSON-LD today); contact values from index.html:17-19 and js/i18n.js:91-95.

#### Scenario: Structured data parses and declares both entities

- WHEN the `application/ld+json` script of a page is extracted and passed to `JSON.parse`
- THEN parsing succeeds and the `@graph` array contains one node of `@type` `Organization` and one node of `@type` `WebSite`

#### Scenario: Organization contact details are present

- WHEN the `Organization` node is inspected
- THEN it carries `telephone` `+86 13926855116`, `email` `atf520@163.com`, a `logo` under `https://www.opuscase.com/images/`, and a postal address naming Shenzhen

### Requirement: robots.txt and sitemap.xml at the site root

The system SHALL publish `/robots.txt` as plain text that allows crawling and points at `https://www.opuscase.com/sitemap.xml`, and `/sitemap.xml` as XML listing exactly the five canonical page URLs.

Evidence: measured `curl -s https://www.opuscase.com/robots.txt` → 200, `text/html`, 17,166 bytes (the homepage); `curl -s https://www.opuscase.com/sitemap.xml` → 200, `text/html`, 17,166 bytes.

#### Scenario: robots.txt is served as plain text with a sitemap pointer

- WHEN `https://www.opuscase.com/robots.txt` is fetched
- THEN the response content type is `text/plain`, the body contains `User-agent: *` and `Sitemap: https://www.opuscase.com/sitemap.xml`, and the body does not begin with `<!DOCTYPE html>`

#### Scenario: sitemap.xml lists exactly the five canonical URLs

- WHEN `https://www.opuscase.com/sitemap.xml` is fetched
- THEN the response content type is `application/xml` (or `text/xml`), the body parses as XML, and it contains exactly five `<loc>` values equal to the five canonical page URLs

#### Scenario: Crawler files are not answered with the homepage

- WHEN `robots.txt` and `sitemap.xml` are fetched on the deployed site
- THEN neither response body equals the homepage HTML and neither is served as `text/html`

### Requirement: Root-absolute asset URLs

The system SHALL reference the stylesheet, the scripts, the product images, the card backdrops and the hero backgrounds with root-absolute URLs (`/css/`, `/js/`, `/images/`) so that a page served from `/ar/` resolves every asset from the site root.

Evidence: index.html:9, index.html:331-334, index.html:101-121, index.html:149-169, index.html:219, js/main.js:14-21, js/i18n.js:22-32.

#### Scenario: Assets resolve from the site root

- WHEN a generated page is inspected
- THEN every `src`, `href` and inline `url()` that points at an asset begins with `/css/`, `/js/` or `/images/`, and no relative `css/`, `js/` or `images/` reference remains

#### Scenario: Subpath pages request the same root assets

- WHEN `/ar/` is loaded with the network panel open
- THEN the stylesheet, the scripts and every image are requested from `/css/style.css`, `/js/…` and `/images/…`, with no request under `/ar/`

### Requirement: Reproducible deterministic build

The system SHALL generate the whole output tree with one Node script that reads only `src/index.html` and the I18N dictionaries, emits no timestamps, random values or machine-specific paths, and exits non-zero when a placeholder has no value.

Evidence: no build tooling exists today (no `package.json`, no `scripts/`); dictionaries at js/i18n.js:7-500 are a classic script with no export.

#### Scenario: Two consecutive builds are byte-identical

- WHEN the build runs twice into two separate output directories
- THEN a recursive diff reports no differences and every file has the same SHA-256 hash in both runs

#### Scenario: An unknown placeholder fails the build

- WHEN the template contains a placeholder whose key is absent from the dictionaries
- THEN the build exits with a non-zero status and names the missing key instead of writing a page containing `{{`
