#!/usr/bin/env node
/* ============================================================
   KECAI Packaging — deterministic static site build
   Reads src/index.html (default template), js/i18n.js and
   css/style.css (inlined into every page's <head>).
   Usage: node scripts/build.mjs [--out DIR] [--template FILE]
   ============================================================ */

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_TEMPLATE = join(ROOT, 'src', 'index.html');
const DICTIONARY = join(ROOT, 'js', 'i18n.js');
const STYLESHEET = join(ROOT, 'css', 'style.css');

/* Language table: order here is also the fixed file write order. */
const LANGS = [
  { lang: 'en', path: '/' },
  { lang: 'zh', path: '/zh/' },
  { lang: 'es', path: '/es/' },
  { lang: 'ru', path: '/ru/' },
  { lang: 'ar', path: '/ar/' },
];

const SITE_URL = 'https://www.opuscase.com';
const KEYWORDS =
  'tin box manufacturer, printed tinplate, tinplate packaging, mooncake tin, tea tin, gift box, metal packaging China';
const OG_LOCALES = {
  en: 'en_US', zh: 'zh_CN', es: 'es_ES', ru: 'ru_RU', ar: 'ar_AR',
};

/* The hreflang matrix is identical on every page: five bare language codes
   plus x-default, all absolute. Built once from the fixed language table. */
const HREFLANG_BLOCK = [
  ...LANGS.map(({ lang, path }) =>
    `  <link rel="alternate" hreflang="${lang}" href="${SITE_URL}${path}" />`),
  `  <link rel="alternate" hreflang="x-default" href="${SITE_URL}/" />`,
].join('\n');

/* One @graph with a fixed Organization node (identical on all pages) and a
   WebSite node whose inLanguage is the page language. Fixed key order and a
   two-space JSON.stringify keep the output deterministic. */
function buildJsonLd(lang) {
  const graph = [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'Shenzhen Kecai Industrial Co., Ltd.',
      alternateName: ['KECAI Packaging', '深圳市柯彩实业有限公司'],
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/images/opt/og-card.png`,
      telephone: '+86 13926855116',
      email: 'atf520@163.com',
      address: {
        '@type': 'PostalAddress',
        streetAddress: '亚钢 1 号 2 栋 301, 平湖镇',
        addressLocality: 'Shenzhen',
        addressRegion: 'Guangdong',
        addressCountry: 'CN',
      },
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: 'KECAI Packaging',
      url: `${SITE_URL}/`,
      inLanguage: lang,
    },
  ];
  const data = { '@context': 'https://schema.org', '@graph': graph };
  return `<script type="application/ld+json">\n${JSON.stringify(data, null, 2)}\n</script>`;
}

/* Root crawler files and declarative routing rules. All derived from SITE_URL
   and the fixed language table so they cannot drift from the pages. No dates,
   no <lastmod>, fixed line order — see design.md decisions 9 and 10. */
function buildRobots() {
  return [
    'User-agent: *',
    'Allow: /',
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    '',
  ].join('\n');
}

function buildSitemap() {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...LANGS.flatMap(({ path }) => [
      '  <url>',
      `    <loc>${SITE_URL}${path}</loc>`,
      '  </url>',
    ]),
    '</urlset>',
    '',
  ].join('\n');
}

function buildRedirects() {
  const nonEn = LANGS.filter(({ lang }) => lang !== 'en');
  return [
    ...nonEn.map(({ lang }) => `/${lang} /${lang}/ 301`),
    ...nonEn.map(({ lang }) => `/${lang}/ /${lang}/index.html 200`),
    '',
  ].join('\n');
}

/* Block tokens hold ready-made HTML and must not be escaped. */
const RAW_TOKENS = new Set(['hreflang', 'jsonld', 'langMenu', 'inlineCss']);
const TOKEN_RE = /\{\{([A-Za-z0-9_.]+)\}\}/g;

function parseArgs(argv) {
  let out = ROOT;
  let template = DEFAULT_TEMPLATE;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--out' || arg === '--template') {
      const value = argv[++i];
      if (!value) throw new Error(`Missing value for ${arg}`);
      if (arg === '--out') out = resolve(value);
      else template = resolve(value);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return { out, template };
}

/* Evaluate the classic script in an empty sandbox and capture `const I18N`.
   Appending `;I18N;` returns the lexical binding as the script's value. */
function loadDictionary() {
  const code = readFileSync(DICTIONARY, 'utf8');
  const i18n = vm.runInNewContext(`${code}\n;I18N;`, Object.create(null));
  if (!i18n || typeof i18n !== 'object') {
    throw new Error('js/i18n.js did not produce an I18N object');
  }
  return i18n;
}

/* Flatten nested dictionaries/arrays into dotted keys:
   nav.home, hero.0.title, productsSection.items.3.text */
function flatten(value, prefix, out) {
  for (const [key, child] of Object.entries(value)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (Array.isArray(child)) {
      child.forEach((item, index) => {
        const itemPath = `${path}.${index}`;
        if (item !== null && typeof item === 'object' && !Array.isArray(item)) {
          flatten(item, itemPath, out);
        } else {
          out[itemPath] = item;
        }
      });
    } else if (child !== null && typeof child === 'object') {
      flatten(child, path, out);
    } else {
      out[path] = child;
    }
  }
  return out;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* The language dropdown is pre-rendered markup: one <li><a> per supported
   language, ordered by the fixed language table, with `class="active"` on the
   page's own language. Each link targets that language's root-absolute URL so
   selection is real navigation (no `href="#"` and no runtime `preventDefault`).
   Labels use each dictionary's own endonym, matching the old runtime menu. */
function buildLangMenu(currentLang, i18n) {
  return LANGS.map(({ lang, path }) => {
    const label = (i18n[lang] && i18n[lang].langName) || lang;
    const active = lang === currentLang ? ' class="active"' : '';
    return `  <li><a href="${path}"${active}>${label}</a></li>`;
  }).join('\n');
}

/* Multi-format hero background URLs derived from each dictionary PNG path.
   /images/<name>.png -> /images/opt/<name>-1536.{webp,avif} (desktop) and
   /images/opt/<name>-960.{webp,avif} (mobile LCP candidate). Only the 1536
   variants are mirrored by heroBgUrls() in js/main.js for the data-bg-*
   attributes; the 960 variants are CSS-only build-context tokens. */
function heroBgUrls(png) {
  const src = String(png || '');
  const name = src.replace(/^.*\//, '').replace(/\.png$/i, '');
  return {
    bgPng: src,
    bgWebp: `/images/opt/${name}-1536.webp`,
    bgAvif: `/images/opt/${name}-1536.avif`,
    bgWebpLcp: `/images/opt/${name}-960.webp`,
    bgAvifLcp: `/images/opt/${name}-960.avif`,
  };
}

/* The complete stylesheet as one <style> block. css/style.css stays the
   source of truth and is still deployed; the generated pages no longer carry
   a render-blocking <link rel="stylesheet"> — they inline the CSS instead. */
function loadStylesheet() {
  const css = readFileSync(STYLESHEET, 'utf8').replace(/\r\n/g, '\n').replace(/\s+$/, '');
  if (!css) throw new Error('css/style.css is empty');
  return `<style>\n${css}\n</style>`;
}

/* One page's token context. The seo block comes from the dictionary, hreflang
   and JSON-LD and the language menu are derived here; inlineCss is the raw
   <style> block shared by every page. */
function buildContext(lang, path, dict, i18n, inlineCss) {
  const ctx = Object.create(null);

  for (const [key, value] of Object.entries(flatten(dict, '', {}))) {
    ctx[`t.${key}`] = value;
  }

  // Three hero slides ship PNG paths in every dictionary; expose the three
  // format variants as build-time tokens for the inline @supports/image-set
  // declarations and the data-bg-* attributes in the template.
  for (let n = 0; n < 3; n++) {
    const hero = dict.hero && dict.hero[n];
    if (!hero || !hero.img) {
      throw new Error(`Missing hero.${n}.img for language: ${lang}`);
    }
    const urls = heroBgUrls(hero.img);
    ctx[`t.hero.${n}.bgPng`] = urls.bgPng;
    ctx[`t.hero.${n}.bgWebp`] = urls.bgWebp;
    ctx[`t.hero.${n}.bgAvif`] = urls.bgAvif;
    ctx[`t.hero.${n}.bgWebpLcp`] = urls.bgWebpLcp;
    ctx[`t.hero.${n}.bgAvifLcp`] = urls.bgAvifLcp;
  }

  ctx['page.lang'] = lang;
  ctx['page.dir'] = dict.dir || 'ltr';
  ctx['page.path'] = path;
  ctx['page.siteUrl'] = SITE_URL;

  const seo = dict.seo || {};
  if (!seo.title || !seo.description) {
    throw new Error(`Missing seo.title/seo.description for language: ${lang}`);
  }
  ctx['seo.title'] = seo.title;
  ctx['seo.description'] = seo.description;
  ctx['seo.keywords'] = KEYWORDS;
  ctx['seo.canonical'] = `${SITE_URL}${path}`;
  ctx['seo.ogLocale'] = OG_LOCALES[lang];
  ctx['seo.image'] = `${SITE_URL}/images/opt/og-card.png`;

  ctx.hreflang = HREFLANG_BLOCK;
  ctx.jsonld = buildJsonLd(lang);
  ctx.langMenu = buildLangMenu(lang, i18n);
  ctx.inlineCss = inlineCss;

  return ctx;
}

/* Single left-to-right pass. A missing key (or a null/undefined value) throws
   with the key name; every other value is HTML-escaped unless it is a raw block. */
function substitute(template, ctx) {
  return template.replace(TOKEN_RE, (match, key) => {
    if (!Object.prototype.hasOwnProperty.call(ctx, key)) {
      throw new Error(`Unknown placeholder: ${key}`);
    }
    const value = ctx[key];
    if (value === undefined || value === null) {
      throw new Error(`Empty placeholder: ${key}`);
    }
    return RAW_TOKENS.has(key) ? String(value) : escapeHtml(value);
  });
}

function main() {
  const { out, template } = parseArgs(process.argv.slice(2));
  const templateText = readFileSync(template, 'utf8').replace(/\r\n/g, '\n');
  const i18n = loadDictionary();
  const inlineCss = loadStylesheet();

  /* Render every page into memory before writing anything, so a failure
     leaves no half-written tree behind. */
  const rendered = [];
  for (const { lang, path } of LANGS) {
    const dict = i18n[lang];
    if (!dict) throw new Error(`Missing dictionary for language: ${lang}`);
    const html = substitute(templateText, buildContext(lang, path, dict, i18n, inlineCss));
    const rel = lang === 'en' ? 'index.html' : `${lang}/index.html`;
    rendered.push({ rel, html: html.endsWith('\n') ? html : `${html}\n` });
  }

  /* Flat fallbacks are byte-identical copies of the non-English pages. Their
     canonical still points at the directory URL (page.path is "/<lang>/"), so
     /<lang>.html consolidates to /<lang>/ — see design.md decision 9. */
  const flatCopies = LANGS
    .filter(({ lang }) => lang !== 'en')
    .map(({ lang }) => ({
      rel: `${lang}.html`,
      html: rendered.find((page) => page.rel === `${lang}/index.html`).html,
    }));

  const crawlerFiles = [
    { rel: 'robots.txt', body: buildRobots() },
    { rel: 'sitemap.xml', body: buildSitemap() },
    { rel: '_redirects', body: buildRedirects() },
  ];

  /* Fixed write order, LF endings, trailing newline on every file: pages,
     flat fallbacks, then crawler/routing files. */
  for (const { rel, html } of [...rendered, ...flatCopies]) {
    const target = join(out, rel);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, html, 'utf8');
  }
  for (const { rel, body } of crawlerFiles) {
    const target = join(out, rel);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, body, 'utf8');
  }

  const total = rendered.length + flatCopies.length + crawlerFiles.length;
  process.stdout.write(`Built ${total} files into ${out}\n`);
}

try {
  main();
} catch (err) {
  process.stderr.write(`build.mjs: ${err.message}\n`);
  process.exit(1);
}
