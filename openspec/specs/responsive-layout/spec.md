## Purpose

Responsive layout is the CSS and document-direction behavior that makes the KECAI Packaging single-page site adapt its structure and spacing to the viewing environment. It governs the width and gutters of the centered content container, the column arrangements of the strengths, products, quality, stats, about, contact and footer grids, how those grids reflow at the 960px and 640px breakpoints, how a few type sizes scale fluidly with the viewport, and how the page mirrors for the Arabic right-to-left language. This capability describes the layout as it currently renders.

## Requirements

### Requirement: Content is held in a constrained, evenly spaced container

The system SHALL cap `.container` at `1180px` with `0 24px` horizontal padding and center it with auto margins, SHALL give each `.section` `90px` of vertical padding with `.alt` sections on a soft background, and SHALL limit `.section-head` to `760px` centered.

Evidence: css/style.css:22, css/style.css:41, css/style.css:43-46.

#### Scenario: Wide viewport content width
- WHEN the viewport is wider than the container maximum
- THEN content is centered within a 1180px column with 24px side gutters

#### Scenario: Section rhythm
- WHEN sections are rendered
- THEN they have 90px top and bottom padding, alternating sections use the soft background, and section headings are capped at 760px and centered

### Requirement: Desktop grids use fixed column tracks per section

The system SHALL lay out the strengths and products grids in `repeat(3, 1fr)` columns with a `26px` gap, quality in `repeat(2, 1fr)`, stats in `repeat(4, 1fr)`, the about grid in `1.05fr 1fr` with a `56px` gap, the contact grid in `1.15fr 1fr` with a `40px` gap and its inner `.row` in `1fr 1fr`, and the footer grid in `1.4fr 1fr 1fr 1.2fr` with a centered footer bottom.

Evidence: css/style.css:274-278, css/style.css:350, css/style.css:454-458, css/style.css:343, css/style.css:575-580, css/style.css:607-623, css/style.css:682-698.

#### Scenario: Card grids at desktop width
- WHEN the viewport is wide enough to be above the 960px breakpoint
- THEN strengths and products render three columns, quality two columns, and stats four columns

#### Scenario: Split layouts at desktop width
- WHEN the about, contact and footer sections render above the 960px breakpoint
- THEN about and contact use their two-column ratios, the contact name/email row is two columns, and the footer uses four columns with a centered bottom line

### Requirement: Layouts collapse at the 960px breakpoint

The system SHALL, for viewports of 960px or less, reduce the strengths and products grids to two columns, collapse the about and contact grids to a single column, reduce the footer grid to two columns, and collapse the quality grid to a single column.

Evidence: css/style.css:721-726.

#### Scenario: Tablet-width reflow
- WHEN the viewport width drops to 960px or below
- THEN the two 3-column card grids become 2-column, the 2-column quality grid becomes 1-column, and about, contact and footer each reduce their column count as specified

### Requirement: Layouts tighten further at the 640px breakpoint

The system SHALL, for viewports of 640px or less, reduce section padding to `64px`, make the strengths and products grids single-column, render stats in `repeat(2, 1fr)` with a `34px 12px` gap, make the footer grid and the contact `.row` single-column, and hide the third topbar contact span.

Evidence: css/style.css:728-734.

#### Scenario: Phone-width reflow
- WHEN the viewport width drops to 640px or below
- THEN section padding shrinks to 64px, card and footer grids become single-column, the contact row stacks, and stats display two per row

#### Scenario: Reduced top bar on phones
- WHEN the viewport is 640px or less
- THEN the third contact span in the top bar is not displayed

### Requirement: Selected text sizes scale fluidly with the viewport

The system SHALL size the section title, hero title, hero subtitle and stat number with `clamp()` expressions so they grow with the viewport between fixed minimum and maximum sizes.

Evidence: css/style.css:56, css/style.css:236, css/style.css:237, css/style.css:344.

#### Scenario: Fluid type bounds
- WHEN the viewport width changes
- THEN each of these text sizes scales within its clamped range rather than staying fixed or growing unbounded

### Requirement: The page mirrors for right-to-left Arabic

The system SHALL set the document `dir` from each dictionary's `dir` field falling back to `ltr`, with the Arabic dictionary declaring `rtl` and the Chinese, English, Spanish and Russian dictionaries declaring `ltr`. In right-to-left mode the hero gradient SHALL flip from `100deg` to `260deg`, and spacing and positioning SHALL follow logical properties rather than physical left/right values.

Evidence: js/i18n.js:393, js/i18n.js:9, js/i18n.js:105, js/i18n.js:201, js/i18n.js:297, js/main.js:42-43, css/style.css:216, css/style.css:713-717, css/style.css:96, css/style.css:345, css/style.css:423, css/style.css:532, css/style.css:547, css/style.css:552, css/style.css:592, css/style.css:741.

#### Scenario: Selecting Arabic mirrors the page
- WHEN a visitor selects Arabic
- THEN the document `dir` becomes `rtl`, the hero overlay gradient uses 260deg, and logical-property offsets mirror their positions

#### Scenario: Selecting a left-to-right language
- WHEN a visitor selects Chinese, English, Spanish or Russian
- THEN the document `dir` becomes `ltr` and the hero gradient uses its default 100deg
