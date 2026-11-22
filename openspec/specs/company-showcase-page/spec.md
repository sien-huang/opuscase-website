## Purpose

The company showcase page is the KECAI Packaging marketing homepage that introduces the manufacturer to prospective customers. It presents the company's strengths, production-scale figures, product catalogue, quality policy, company background, and contact details as a single scrolling page, with in-page navigation links that jump between those sections and an inquiry form that captures leads. This capability covers the structure of the showcase sections, their anchor navigation, the runtime population of their content, the displayed contact details, and the inquiry form. The rotating hero banner, scroll-driven reveal and count-up animations, and language switching are governed by separate capabilities.

## Requirements

### Requirement: Named in-page section anchors

The system SHALL assign the ids `home`, `strengths`, `products`, `quality`, `about`, and `contact` to the corresponding page sections, and SHALL wire the logo link, the header navigation links, the quote button, and the footer links to these in-page anchor targets.

Evidence: index.html:57, index.html:93, index.html:140, index.html:180, index.html:216, index.html:234, index.html:36, index.html:50, index.html:44-49, index.html:304-316.

#### Scenario: Section anchor targets exist
- WHEN the homepage markup is parsed
- THEN the hero, strengths, products, quality, about, and contact sections carry the ids `home`, `strengths`, `products`, `quality`, `about`, and `contact` respectively

#### Scenario: Anchor links navigate within the page
- WHEN a visitor activates the logo (`#home`), a header navigation link such as `#about`, the quote button (`#contact`), or a footer link
- THEN the browser navigates to the section whose id matches the link's fragment

### Requirement: Showcase section layout

The system SHALL organize the page into Strengths, Stats, Products, Quality, About, and Contact sections, with localized section headings in the Strengths, Products, Quality, About, and Contact sections supplied at runtime through `data-i18n` placeholders, and SHALL render a four-figure stats band with `data-target` values of 18, 5000, 2000, and 100.

Evidence: index.html:92-137, index.html:139-146, index.html:179-185, index.html:215-225, index.html:233-240.

#### Scenario: Showcase sections are present
- WHEN the homepage is viewed
- THEN the strengths, stats, products, quality, about, and contact sections appear as distinct blocks forming the body of the page

#### Scenario: Stats figures carry numeric targets
- WHEN the stats band is rendered
- THEN four stat figures are present with `data-target` values 18, 5000, 2000, and 100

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


### Requirement: Contact inquiry form

The system SHALL present an inquiry form with required name, email, and message fields and an optional phone field; on submit it SHALL disable the submit button showing a localized "sending" label, then insert a payload of the field values plus the current language into the `inquiries` table when the cloud SDK is available, showing a localized success message on success or a localized failure message on error, while restoring the button in either case. When the SDK is unavailable it SHALL instead show the success message after a 600 ms delay and reset the form.

Evidence: index.html:243-264, js/main.js:325-382.

#### Scenario: Online submission succeeds
- WHEN the visitor submits the form and the cloud SDK is available
- THEN the button is disabled with the sending label, a payload containing name, email, phone, message, and `lang` is inserted, and on success a localized success message is shown, the form is reset, and the button is restored

#### Scenario: Offline demo submission
- WHEN the visitor submits the form and the cloud SDK is unavailable
- THEN after 600 ms the localized success message is shown, the form is reset, and the button is restored

#### Scenario: Submission error
- WHEN the cloud insert returns an error or rejects
- THEN a localized failure message is shown and the submit button is restored

### Requirement: Displayed company contact details

The system SHALL display the company phone number and email address in the top bar, and SHALL list the company name, contact person, phone, email as a `mailto:` link, and address in the contact information card.

Evidence: index.html:17-21, index.html:266-288.

#### Scenario: Contact details are visible
- WHEN the homepage is viewed
- THEN the top bar shows phone `+86 13926855116` and email `atf520@163.com`, and the contact card lists the company, contact person, phone, email link, and address
