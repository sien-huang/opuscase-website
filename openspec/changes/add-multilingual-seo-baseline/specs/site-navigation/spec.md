# Site Navigation (delta)

## MODIFIED Requirements

### Requirement: The language dropdown opens, closes on outside click, and closes on selection

The system SHALL keep `#lang-menu` hidden until it carries `open`, toggle that class when `#lang-toggle` is clicked while stopping propagation, remove it on any document click, and treat choosing a language as navigation to that language's page rather than an in-place text swap. The toggle is labeled "Language".

Evidence: css/style.css:93-105, index.html:23, js/main.js:281-293, js/main.js:182-186.

#### Scenario: Opening the language menu

- WHEN a visitor clicks the Language toggle
- THEN the menu becomes visible and the click does not immediately reach the document-level close handler

#### Scenario: Closing on an outside click

- WHEN the language menu is open and the visitor clicks elsewhere on the document
- THEN the `open` class is removed and the menu is hidden

#### Scenario: Closing when a language is chosen

- WHEN a visitor selects a language option
- THEN the browser navigates to that language's URL (`/zh/`, `/es/`, `/ru/`, `/ar/` or `/`) and the destination page is in that language, with no `preventDefault` keeping the visitor on the current URL
