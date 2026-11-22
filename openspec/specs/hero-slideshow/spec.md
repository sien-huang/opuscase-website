## Purpose

The hero slideshow is the rotating banner at the top of the KECAI Packaging marketing homepage. It presents a small set of promotional slides one at a time, automatically cycling through them and also letting visitors jump to a specific slide with numbered controls. This capability governs which slide is visible, how and when the active slide changes, how the matching control is highlighted, and how each slide gets its localized heading and background image.

## Requirements

### Requirement: Three hero slides and matching controls exist with the first active

The system SHALL render exactly three `.hero-slide` elements and three `.hero-dot` controls in the DOM, and SHALL mark the first slide and first dot with the `active` class on initial load.

Evidence: index.html:58-84, index.html:85-89.

#### Scenario: Initial hero markup
- WHEN the homepage is loaded
- THEN three `.hero-slide` divs and three `.hero-dot` buttons are present, with the first slide and first dot carrying the `active` class and the dots labeled "Slide 1", "Slide 2", and "Slide 3"

### Requirement: Slide selection cycles modulo the slide count

The system SHALL set the active slide by computing `(i + slides.length) % slides.length`, applying the `active` class to exactly the slide at the resulting index and removing it from all others.

Evidence: js/main.js:196-207.

#### Scenario: Advancing past the last slide
- WHEN slide selection is requested with an index beyond the final slide
- THEN the active class wraps to the first slide so that the sequence is cyclic

#### Scenario: Synchronizing the active dot
- WHEN a slide becomes active
- THEN the dot at the same index receives the `active` class and every other dot loses it

### Requirement: The slideshow auto-advances every six seconds

The system SHALL schedule a repeating six-second interval that advances the active slide to `heroIndex + 1`.

Evidence: js/main.js:222-225.

#### Scenario: Automatic advance
- WHEN the slideshow has been running for six seconds without interaction
- THEN the next slide in cyclic order becomes active

### Requirement: Manual dot clicks reset the auto-advance timer

The system SHALL, on each dot click, select that dot's slide and restart the auto-advance interval, clearing any previously scheduled interval first.

Evidence: js/main.js:209-220, js/main.js:222-225.

#### Scenario: Clicking a dot resets the countdown
- WHEN a visitor clicks a dot
- THEN the corresponding slide becomes active and the six-second auto-advance countdown restarts from that moment

### Requirement: Only the active slide is visually shown

The system SHALL, via CSS, display only the `.active` slide with `opacity:1` and `z-index:1` while keeping all other slides at `opacity:0`, transitioning opacity over `0.9s ease`, and SHALL run the `heroZoom` 7s keyframe on the active slide's `.hero-bg` and highlight the active dot in green.

Evidence: css/style.css:194-202, css/style.css:210-211, css/style.css:260-270.

#### Scenario: Transition between slides
- WHEN the active slide changes
- THEN the newly active slide fades in over 0.9 seconds with its background zooming via `heroZoom`, the previous slide fades out, and the matching dot appears green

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

