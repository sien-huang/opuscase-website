## Purpose
The contact form captures a prospect's inquiry on the public marketing site and submits it through the WorkBuddy Cloud SDK when available, falling back to a local demo confirmation when the SDK is absent; all field labels and status messages are localized to the active language.

## Requirements

### Requirement: Inquiry form fields and localized labels
The system SHALL present a four-field inquiry form containing `name` (text, required), `email` (email, required), `phone` (tel, optional), and `message` (textarea, required), and SHALL fill each field's `<label>` text from the active language dictionary via the `contact-name`, `contact-email`, `contact-phone`, and `contact-message` `data-i18n` keys.

Evidence: index.html:243-263; js/main.js:152-155.

#### Scenario: Form rendered on page load
- WHEN the page initializes a language via `setLang()`
- THEN the form shows name, email, phone, and message inputs with name/email/message marked required, phone optional, and all four labels populated in the current language.

### Requirement: Submit handler builds payload
The system SHALL intercept the form's `submit` event with `preventDefault()` and construct a payload object of `{ name, email, phone, message, lang }`, where the first four values come from the corresponding form elements (defaulting to empty strings) and `lang` is the current language code.

Evidence: js/main.js:328-339.

#### Scenario: User submits the inquiry form
- WHEN the submit button is activated
- THEN the default navigation is prevented and a payload containing the five fields is built for submission.

### Requirement: Success and failure status handling
The system SHALL report outcomes through the `#form-status` element: on success it sets text and the `ok` class then calls `form.reset()`, while on failure it sets text and the `err` class and does NOT reset the form.

Evidence: js/main.js:341-353.

#### Scenario: Submission succeeds
- WHEN `showOk()` is invoked with a localized success message
- THEN the status element shows that message with class `form-status ok` and the form fields are cleared.

#### Scenario: Submission fails
- WHEN `showFail()` is invoked with a localized failure message
- THEN the status element shows that message with class `form-status err` and the entered field values remain intact.

### Requirement: SDK-less demo path
The system SHALL, when `kecaiCloud` or `kecaiCloud.database` is unavailable, disable the submit button and show the localized `sending` text, then after 600ms restore the button and show the localized `ok` success message via `showOk()`.

Evidence: js/main.js:355-362.

#### Scenario: SDK not loaded
- WHEN the form is submitted while the cloud SDK is absent (e.g. offline preview)
- THEN the button is disabled and shows "sending" for 600ms, after which it is re-enabled and a success status is shown and the form is reset.

### Requirement: SDK persistence path
The system SHALL, when `kecaiCloud.database` is available, disable the button and show `sending`, then call `.from("inquiries").insert(payload)`; on resolution it re-enables the button and calls `showFail()` when `res && res.error`, otherwise `showOk()`; on rejection via `.catch()` it re-enables the button and calls `showFail()`.

Evidence: js/main.js:365-380.

#### Scenario: Insert resolves without error
- WHEN `.insert(payload)` resolves with a result lacking `error`
- THEN the button is restored and `showOk()` reports success and resets the form.

#### Scenario: Insert resolves with an error
- WHEN `.insert(payload)` resolves with `res.error` set
- THEN the button is restored and `showFail()` reports failure without resetting the form.

#### Scenario: Insert promise rejects
- WHEN `.insert(payload)` rejects
- THEN the `.catch()` handler restores the button and calls `showFail()` without resetting the form.

UNVERIFIED: response object shape of insert(payload) and whether res.error is the only failure signal — SDK from remote @dev CDN, not in repo.

### Requirement: Cloud client wiring and localized messages
The system SHALL configure the cloud client with the `KECAI_PUBLIC_CONFIG` endpoint and publishable key when `WorkBuddyCloud.createWorkBuddyCloud` exists, load the SDK CDN script before `i18n.js`, `cloud.js`, and `main.js`, and supply localized `send`, `sending`, `ok`, and `fail` strings in each language dictionary.

Evidence: js/cloud.js:9-19; index.html:331-334; js/i18n.js:87-89, 183-185, 279-281, 375-377, 471-473.

#### Scenario: SDK global present at load
- WHEN `window.WorkBuddyCloud.createWorkBuddyCloud` exists when `cloud.js` runs
- THEN `kecaiCloud` is initialized with the configured endpoint and publishable key for use by the form handler.

#### Scenario: Status strings follow active language
- WHEN the active language changes
- THEN the button labels and success/failure messages shown by the form come from that language's `contactSection.send`, `sending`, `ok`, and `fail` values.

UNVERIFIED: existence of a server-side inquiries table/schema with name/email/phone/message/lang — no migration in repo.
