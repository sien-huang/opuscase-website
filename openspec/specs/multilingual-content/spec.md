## Purpose

The multilingual content capability makes the KECAI Packaging marketing homepage available in five languages with correct text direction. It governs the set of supported languages, how the initial language is chosen from saved preference or browser settings, how selecting a language rewrites the page text, document title, and direction, how the language dropdown menu is built and toggled, and the CSS that shows the dropdown and adapts the layout for right-to-left Arabic. All localized strings live in the I18N dictionaries consumed by the page scripts.

## Requirements

### Requirement: Supported languages and text direction

The system SHALL support exactly five language codes — `zh`, `en`, `es`, `ru`, and `ar` — and SHALL set text direction to `ltr` for every dictionary except `ar`, which is `rtl`, writing the active direction to the document root.

Evidence: js/main.js:9, js/i18n.js:9, js/i18n.js:105, js/i18n.js:201, js/i18n.js:297, js/i18n.js:393, js/main.js:43.

#### Scenario: Arabic is right-to-left
- WHEN Arabic (`ar`) is the active language
- THEN the document root receives `dir="rtl"`

#### Scenario: Other languages are left-to-right
- WHEN any of `zh`, `en`, `es`, or `ru` is the active language
- THEN the document root receives `dir="ltr"`

### Requirement: Initial language comes from the URL path

The system SHALL derive the page language from the URL path only: `/zh/`, `/es/`, `/ru/` and `/ar/` select that language and every other path selects `en`. A saved `kecai_lang` value or the navigator language SHALL NOT change the language of a loaded page, and no first visit SHALL be redirected by script.

Evidence: js/main.js:25-35, js/main.js:391-393; measured `curl -s https://www.opuscase.com/es/` → 200, 17,166 bytes identical to `/`.

#### Scenario: Subpath URL selects its language

- WHEN `/es/` is loaded
- THEN the document root carries `lang="es"` and `dir="ltr"` and the body text is Spanish

#### Scenario: Root URL stays English

- WHEN `/` is loaded while `kecai_lang` holds `zh` and the navigator language starts with `zh`
- THEN the document root carries `lang="en"` and the body text is English

#### Scenario: Saved preference never overrides the URL

- WHEN `/ru/` is loaded while `kecai_lang` holds `es`
- THEN the page stays Russian and no Spanish text replaces it

#### Scenario: No client-side redirect on first visit

- WHEN a visitor opens any of the five language URLs
- THEN the address bar keeps that URL, the session history gains no entry, and the rendered language matches the path

### Requirement: Applying a language document-wide

The system SHALL, when it applies the page's language, set the root `lang` and `dir`, fill every localized element, mark that language's menu link `active`, set `#lang-current`, set `document.title` to that language's own title, and record the code in `kecai_lang`. Every language SHALL carry its own title and description.

Evidence: js/main.js:37-51 (today forces the English title), js/i18n.js:104-106, js/i18n.js:200-202, js/i18n.js:296-298, js/i18n.js:392-394.

#### Scenario: Switching to a non-Chinese language

- WHEN language `es` is applied
- THEN the root `lang` becomes `es` and `dir` becomes `ltr`, all `data-i18n` text is localized, `#lang-current` reads `Español`, and `document.title` is the Spanish title rather than the English one

#### Scenario: Switching to Chinese

- WHEN language `zh` is applied
- THEN `document.title` becomes the Chinese title

#### Scenario: Every language has a distinct title

- WHEN the five language pages are compared
- THEN each has its own non-empty title, all five titles differ from one another, and only `/` carries the English title

#### Scenario: Direction follows the page language

- WHEN `/ar/` is loaded
- THEN the root element carries `lang="ar"` and `dir="rtl"`, while the other four pages carry `dir="ltr"`

#### Scenario: The chosen language is recorded locally

- WHEN a language page has finished booting
- THEN `localStorage.kecai_lang` equals that page's language code


### Requirement: Language menu behavior

The system SHALL render the language menu in the served markup with one link per language pointing at `/`, `/zh/`, `/es/`, `/ru/` and `/ar/`, marking the current one `active`. Activating a link SHALL navigate there; no link SHALL point at `#` and no click SHALL be intercepted. The toggle SHALL toggle `open`, and a document click SHALL remove it.

Evidence: js/main.js:172-190, js/main.js:281-293, index.html:28 (empty menu today).

#### Scenario: Menu lists all languages with the active one marked

- WHEN the served markup of a page is inspected
- THEN the menu contains one link for each of the five languages, and the link matching the page's language carries the `active` class

#### Scenario: Menu links target the language URLs

- WHEN the served markup is inspected
- THEN the five links carry `href` values `/`, `/zh/`, `/es/`, `/ru/` and `/ar/`, and no link carries `href="#"`

#### Scenario: Selecting a language closes the menu

- WHEN a visitor activates a menu link
- THEN the browser navigates to that language's page, so the open menu is gone with the page it belonged to

#### Scenario: Menu links are present in the served markup

- WHEN the five links are counted in the HTML before any script runs
- THEN all five are present, so a crawler that does not execute scripts still sees every language URL

#### Scenario: Toggling and outside clicks

- WHEN the toggle button is clicked
- THEN the `open` class is toggled; and WHEN a click occurs elsewhere in the document
- THEN the `open` class is removed


### Requirement: Dropdown styling and RTL adaptation

The system SHALL keep `.lang-menu` hidden by default and display it when the `open` class is present, position it using `inset-inline-end: 0`, highlight the `active` link, and apply a flipped hero overlay gradient when the document direction is `rtl`.

Evidence: css/style.css:93-105, css/style.css:96, css/style.css:114, css/style.css:713-717.

#### Scenario: Dropdown visibility
- WHEN the `open` class is absent from `.lang-menu`
- THEN the menu has `display: none`; and WHEN `open` is present
- THEN the menu has `display: block`

#### Scenario: Right-to-left gradient
- WHEN the document direction is `rtl`
- THEN the hero slide overlay uses the `[dir="rtl"]` 260-degree gradient rule
