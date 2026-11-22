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

The system SHALL populate the empty text placeholders and card collections of every showcase section from the active I18N dictionary: strength cards, the stats suffixes and labels, all six product cards (image source falling back from `PRODUCT_IMGS`, localized `alt` text, title, and description), quality cards, the about block, the contact block, and the footer.

Evidence: js/main.js:58-170, js/main.js:83-95, js/main.js:97-109, js/main.js:111-127, js/main.js:129-139, js/main.js:141-146, js/main.js:148-162, js/main.js:164-169, index.html:100-124, index.html:130-137, index.html:147-175, index.html:186-210, index.html:216-231, index.html:241-289, index.html:294-329.

#### Scenario: Placeholders are empty in the raw markup
- WHEN the page's HTML is loaded before scripts run
- THEN the section headings, card titles, card descriptions, and stat labels exist as empty placeholders awaiting population

#### Scenario: Cards are filled from the active dictionary
- WHEN `setLang` applies a dictionary via `applyTexts`
- THEN each strength, product, and quality card, each stat suffix and label, the about and contact text, and the footer text display the values for the active language, with all six product images using `PRODUCT_IMGS` and localized alt text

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
