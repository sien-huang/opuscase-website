# Hero Slideshow (delta)

## MODIFIED Requirements

### Requirement: Slide content and background come from localized data

The system SHALL ship each of the three hero slides with its heading, subheading, button label and background image already written into the served markup from the page language's `hero` entries, the background referenced by a root-absolute URL, while runtime selection still cycles slides.

Evidence: index.html:58-84, js/main.js:69-81 (today's runtime write), css/style.css:203-208, js/i18n.js:18-34.

#### Scenario: Localized slide content on load

- WHEN the page's DOM is ready
- THEN slide 0 is active, the six-second auto-advance interval has started, and each slide displays the heading and background written for the page's language

#### Scenario: Slides ship with text and background

- WHEN the served HTML of `/zh/` is inspected before scripts run
- THEN each of the three slides has a non-empty `.hero-title`, `.hero-sub` and `.hero-btn` in Chinese and a `.hero-bg` element carrying an inline `background-image`

#### Scenario: Backgrounds are root-absolute

- WHEN any language page is served
- THEN the three background URLs and every `<img src>` begin with `/images/`

#### Scenario: Runtime cycling still changes slides

- WHEN six seconds pass or a visitor clicks a dot
- THEN the active slide changes to the next or the chosen slide, and each slide keeps its own text and background
