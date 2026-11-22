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

### Requirement: Initial language detection

The system SHALL select the initial language by first using a supported code saved in the `kecai_lang` localStorage key, otherwise matching the navigator language prefix in the order `zh`, `es`, `ru`, `ar`, otherwise falling back to `en`.

Evidence: js/main.js:25-35.

#### Scenario: Saved preference wins
- WHEN `kecai_lang` holds one of the supported codes
- THEN that saved code is used as the initial language

#### Scenario: Browser fallback and default
- WHEN no valid saved code exists and the navigator language begins with `es`
- THEN `es` is selected; and WHEN no navigator prefix matches
- THEN `en` is used as the default

### Requirement: Applying a language document-wide

The system SHALL, when a language is set, persist the code to localStorage, set the document root's `lang` and `dir` attributes from the dictionary, replace all localized text via `applyTexts`, rebuild the language menu, set `#lang-current` to the dictionary's `langName`, and set `document.title` to the Chinese company title only for `zh` and to the English company title for every other language.

Evidence: js/main.js:37-51.

#### Scenario: Switching to a non-Chinese language
- WHEN language `es` is applied
- THEN the root `lang` becomes `es` and `dir` becomes `ltr`, all `data-i18n` text is localized, `#lang-current` reads `Español`, and `document.title` is the English company title

#### Scenario: Switching to Chinese
- WHEN language `zh` is applied
- THEN `document.title` becomes the Chinese company title

### Requirement: Language menu behavior

The system SHALL rebuild the language menu on every language change with one link per supported code, mark the active code with the `active` class, and on a link click call `setLang` for that code and close the menu by removing `open`. The toggle button SHALL toggle the `open` class, and a click elsewhere in the document SHALL remove it.

Evidence: js/main.js:172-186, js/main.js:281-292.

#### Scenario: Menu lists all languages with the active one marked
- WHEN the language menu is built
- THEN it contains one link for each of the five codes and the link matching the current language carries the `active` class

#### Scenario: Selecting a language closes the menu
- WHEN a visitor clicks a menu link
- THEN `setLang` is called for that language and the `open` class is removed from the menu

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
