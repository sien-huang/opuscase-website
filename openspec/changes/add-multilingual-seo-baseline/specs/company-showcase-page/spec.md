# Company Showcase Page (delta)

## MODIFIED Requirements

### Requirement: Runtime-populated section content

The system SHALL serve every showcase section already filled with the page language's text — strength cards, stats with their suffixes and labels, the six product cards, quality cards, the about block, the contact block and the footer — with the section ids and their order unchanged.

Evidence: index.html:100-329 (today's empty placeholders), js/main.js:58-170, js/main.js:53-56; planned src/index.html and scripts/build.mjs.

#### Scenario: Placeholders are empty in the raw markup

- WHEN the page template is read before the build runs
- THEN the section text slots hold no language text, because every language page is filled from the dictionaries at build time

#### Scenario: Cards are filled from the active dictionary

- WHEN the served page for a language is inspected
- THEN six strength cards, six product cards, four quality cards and four stat figures each show that language's title, text, suffix and label, and every product image uses the root-absolute product image path with a localized `alt` attribute

#### Scenario: Served markup already contains section text

- WHEN any of the five language pages is fetched with scripts disabled
- THEN the strengths, products, quality, about, contact and footer text nodes are non-empty and written in that page's language

#### Scenario: Every data-i18n element is filled

- WHEN the served markup of a language page is scanned for elements carrying `data-i18n`
- THEN all 59 such elements have non-empty text, including the eleven keys that appear twice (`contact-addr`, `nav-home`, `nav-about`, `nav-products`, `nav-quality`, `nav-strengths`, `nav-quote`, `products-tag`, `contact-person`, `contact-phonelabel`, `contact-emaillabel`)

#### Scenario: Section anchors and order are unchanged

- WHEN the served page structure is compared with today's homepage
- THEN the sections `#home`, `#strengths`, `#stats-band`, `#products`, `#quality`, `#about` and `#contact` appear in the same order with the same ids

#### Scenario: Reapplying the page dictionary changes nothing

- WHEN the boot script applies the dictionary for the page's language
- THEN the visible text, the document direction and the document title remain exactly as served
