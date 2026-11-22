## Purpose

Site navigation is the set of controls and links that let a visitor move around the KECAI Packaging single-page site and switch its language. It includes the in-page anchor links in the header, footer and call-to-action buttons; the sticky header that stays available while scrolling; the compact hamburger menu used on narrow screens; the language dropdown in the top bar; and the auto-filled copyright year in the footer. This capability records what those controls do today: where each link points, how the header and menus appear and disappear, and how the displayed year is produced.

## Requirements

### Requirement: In-page links jump to section anchors with smooth scrolling

The system SHALL provide anchor links that point at the site's section IDs, and SHALL scroll the document smoothly to the target when one is followed. The header offers seven navigation anchors (six section links plus a quote button) together with the logo linking `#home`; the footer repeats section links; and hero, products and about call-to-action anchors target `#products` or `#contact`.

Evidence: index.html:36, index.html:43-51, index.html:304-307, index.html:313-315, index.html:64, index.html:73, index.html:82, index.html:173-175, index.html:228, css/style.css:27.

#### Scenario: Following a section link
- WHEN a visitor activates a navigation, footer or call-to-action anchor such as `#products` or `#contact`
- THEN the document scrolls smoothly to the section carrying that id

#### Scenario: Returning to the top via the logo
- WHEN a visitor activates the logo link
- THEN the document scrolls smoothly to the `#home` hero section

### Requirement: The header stays pinned and gains a shadow after scrolling

The system SHALL keep `#site-header` sticky at `top:0` with `z-index:50` and a blurred translucent background, and SHALL add the `scrolled` class when `window.scrollY` is greater than 40, which applies a `0 6px 24px rgba(1,42,74,0.12)` box-shadow transitioned over `0.3s`.

Evidence: css/style.css:118-126, css/style.css:127, js/main.js:295-300.

#### Scenario: Header remains visible while scrolling
- WHEN the page is scrolled to any depth
- THEN the header remains fixed at the top of the viewport, above page content, with its blurred background

#### Scenario: Shadow appears past the scroll threshold
- WHEN the visitor scrolls more than 40 pixels down the page
- THEN the header receives the `scrolled` class and a drop shadow that animates in over 0.3 seconds

#### Scenario: Shadow is absent near the top
- WHEN the scroll position is at or below 40 pixels
- THEN the header has no `scrolled` class and no drop shadow

### Requirement: A toggle opens the compact menu on narrow screens

The system SHALL hide `#nav-toggle` (`display:none`) and show the navigation links inline by default, and at viewports of 640px or less SHALL show the toggle (`display:block`) and hide the links until they carry the `open` class, at which point they render as a vertical, full-width dropdown below the header. Activating the toggle SHALL flip that `open` class.

Evidence: css/style.css:170-171, css/style.css:736-751, index.html:52, js/main.js:268-274.

#### Scenario: Wide viewport navigation
- WHEN the viewport is wider than 640px
- THEN the hamburger toggle is hidden and the navigation links are displayed inline in the header

#### Scenario: Opening the mobile menu
- WHEN a visitor on a viewport of 640px or less taps the toggle labeled "Menu"
- THEN the navigation links appear as a vertical dropdown beneath the header

#### Scenario: Closing the mobile menu with the toggle
- WHEN a visitor taps the same toggle a second time
- THEN the `open` class is toggled off and the dropdown is hidden

### Requirement: The mobile menu closes on a link tap in addition to the toggle

The system SHALL remove the `open` class from the navigation links when a click within them lands on an `A` element. A link tap is the only dismissal path besides the toggle itself; no outside-click, Escape-key or scroll handler closes this menu.

Evidence: js/main.js:275-277, js/main.js:268-300.

#### Scenario: Dismissing the menu by following a link
- WHEN a visitor taps a link inside the open mobile menu
- THEN the `open` class is removed and the dropdown collapses

#### Scenario: No other dismissal paths
- WHEN the menu is open and the visitor clicks outside it, presses Escape, or scrolls
- THEN the mobile menu stays open because no such handler removes its `open` class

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


### Requirement: The footer shows the current year

The system SHALL write the current four-digit year, obtained from `new Date().getFullYear()`, into the `#year` span of the footer copyright line.

Evidence: js/main.js:384-387, index.html:325-327.

#### Scenario: Copyright year on load
- WHEN the page finishes loading
- THEN the footer copyright line displays the current calendar year
