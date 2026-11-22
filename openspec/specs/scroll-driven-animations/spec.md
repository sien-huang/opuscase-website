## Purpose
The site progressively reveals content as the user scrolls and counts the headline statistics up to their target values, while providing explicit "no-anim" and missing-API fallbacks so the page remains fully readable in test, screenshot, and legacy-browser conditions.

## Requirements

### Requirement: Reveal elements on intersection
The system SHALL observe every `.reveal` element with an IntersectionObserver at threshold 0.12, add the `visible` class to an element when it becomes at least 12% visible, and then unobserve it so the reveal happens only once.

Evidence: js/main.js:302-303, 314-322.

#### Scenario: Element scrolls into view
- WHEN a `.reveal` element crosses the 0.12 intersection threshold
- THEN the system adds `visible` to that element and calls `io.unobserve` on it, so it is not revealed again.

### Requirement: noanim reveal early-return
The system SHALL, when the URL query string contains `noanim`, take early-return branches that skip the animation machinery: `initReveal()` adds `no-anim` to the document root and `visible` to every `.reveal` element then returns, and `animateCounters()` renders each counter's final value immediately then returns.

Evidence: js/main.js:233-240, 304-309.

#### Scenario: Page loaded with noanim query parameter
- WHEN the page loads with `?noanim=1` in the URL
- THEN all `.reveal` elements are immediately given `visible`, `no-anim` is added to the root, each counter shows its final localized value, and neither the IntersectionObserver nor the scroll-driven counter animation is started.

### Requirement: Missing IntersectionObserver fallback
The system SHALL, when `IntersectionObserver` is not present in `window`, add `visible` to all `.reveal` elements immediately instead of setting up an observer.

Evidence: js/main.js:310-313.

#### Scenario: Browser lacks IntersectionObserver
- WHEN `IntersectionObserver` is not in `window`
- THEN every `.reveal` element is given `visible` directly and the page renders without entrances being deferred.

### Requirement: Reveal CSS hidden and visible states
The system SHALL render `.reveal` elements initially at `opacity: 0` with `transform: translateY(26px)`, and transition them to `opacity: 1` and no transform over 0.7s when the `visible` class is applied.

Evidence: css/style.css:702-703.

#### Scenario: Element before reveal
- WHEN a `.reveal` element does not yet carry the `visible` class
- THEN it is rendered transparent and shifted down by 26px.

#### Scenario: Element after reveal class applied
- WHEN the `visible` class is added to a `.reveal` element
- THEN it animates over 0.7s to full opacity and no transform.

### Requirement: no-anim CSS motion freeze
The system SHALL, whenever the `no-anim` class is on the document root, force all CSS `transition` and `animation` properties to `none !important` on all elements and their `::before`/`::after` pseudo-elements.

Evidence: css/style.css:706-710.

#### Scenario: no-anim root class active
- WHEN the document root has the `no-anim` class
- THEN transitions and animations on every element and pseudo-element are suppressed via `none !important`.

### Requirement: Stat counters and their runtime targets
The system SHALL initialize each stat during `applyTexts()` by overwriting the displayed `.stat-num` text with the localized `st.num` at js/main.js:108 and setting `data-target` to that localized string with all non-digit characters stripped via `st.num.replace(/[^0-9]/g, "")` at js/main.js:105; because `setLang()` runs at js/main.js:393 and calls `applyTexts()` before `animateCounters()` is invoked at js/main.js:402, the pre-animation rendered value may be the localized number rather than the literal `0` present in the static HTML. The static HTML targets are 18/5000/2000/100 (index.html:132-135) and the zh i18n stats are also 18/5000/2000/100 (js/i18n.js:48-51), but en/es/ru/ar use `5,000`/`5.000`/`5 000`/`5000` and `20M`/`20M`/`20 млн`/`20 مليون` (js/i18n.js:144-147, 240-243, 336-339, 432-435); digit stripping at js/main.js:105 therefore makes the runtime `data-target` of the third stat `20` in non-zh languages. The counter animation SHALL, when the stats band's top is less than `window.innerHeight - 60`, animate each `.stat-num[data-target]` to its `data-target` over 1400ms using an ease-out cubic curve driven by `requestAnimationFrame` (`floor(target * (1 - (1 - progress)^3))` per frame), firing at most once per page load via the `seen` flag.

Evidence: js/main.js:105, 108, 241-259, 393, 402; index.html:132-135; js/i18n.js:48-51, 144-147, 240-243, 336-339, 432-435.

#### Scenario: Boot order sets displayed value before animation
- WHEN the page boots and `setLang()` calls `applyTexts()` before `animateCounters()` runs
- THEN each `.stat-num` displays its localized `st.num` immediately, so the value seen before animation starts is the localized number rather than necessarily the static `0`.

#### Scenario: Non-zh third-stat target after digit stripping
- WHEN the current language is en, es, ru, or ar and `applyTexts()` processes the third stat
- THEN its `data-target` becomes `20` because `st.num` (`20M`/`20M`/`20 млн`/`20 مليون`) is reduced to its digits.

#### Scenario: Stats band scrolls into view
- WHEN the stats band's bounding-rect top falls below `window.innerHeight - 60`
- THEN each stat number counts up to its `data-target` over 1400ms using the ease-out cubic `requestAnimationFrame` loop and ends at `target.toLocaleString()`.

#### Scenario: Counter animation runs only once
- WHEN the scroll handler's `run` callback fires after the animation has already started
- THEN the `seen` flag causes an early return and no second animation begins.
