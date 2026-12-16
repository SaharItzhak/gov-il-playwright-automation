# Test Selection & Risk-Based Prioritization

## Objective

The assignment requests central public Gov.il flows (navigation, search, element integrity) and simulation of entry to the government personal area using Playwright in JS/TS. This focused suite covers discovery, meaningful public information, validation, localization and cross-system handoffs; it does not certify every government service. No actual private data, authentication submission, payment or government application is sent.

## Selection model

- **Severity:** potential impact of the defect on a citizen; Critical (major loss of access to personal services), High (important journey impaired), Medium (localized validation/usability failure), Low (minor impact). These are qualitative classifications; not a universal standard.
- **Priority:** urgency of testing; High for important high-reach/risk flows, Medium for valuable secondary coverage, Low for future supplementary coverage. Feasibility is separate: blocked high-priority cases remain high priority.
- **Frequency:** [Gov.il browsing data](https://www.gov.il/he/performance) lists online tax coordination among popular pages. This supports selecting it over sports-driving renewal; no exact usage rank or effect is assumed.
- **Business impact:** loss of a passport abroad is potentially urgent regardless of frequency. [Official travel-document information](https://www.gov.il/he/service/issuing_and_extending_travel_documents) provides the expected consular workflow.
- **Integration risk:** [tax coordination](https://www.gov.il/he/service/tax-coordination-online) leads to a separate Tax Authority system. Verify the handoff and destination UI, not just an href.
- **Breadth:** prioritize different failure modes and meaningful expected results. Direct service entry is covered without depending on Google, its ranking or an unverified external-traffic percentage.

## Inventory

| ID | Severity / Priority | Expected behavior and rationale | Status / limits |
|---|---|---|---|
| TC01 | High / High | Search for tax coordination, select exact online service, verify title, description, ministry and CTA. Popular representative flow replaces sports-driving renewal; a single result count would not prove relevance. | Interactive UI verified; no submission. |
| TC02 | Critical / High | Personal area opens national identity UI (optional landing step); ID and password fields usable; empty submit disabled. Explicit assignment requirement and shared entry to services. | Public pre-authentication only. |
| TC03 | High / High | Government directory filter shows Culture and Sport, excludes unrelated ministry, opens correct ministry. Independent discovery mechanism. | Public read-only. |
| TC04 | Medium / Medium | Enter 1, 3 and 8 digits, then 123456789; verify distinct short-ID and checksum-invalid messages. Efficiently reuse one isolated form. | Exact messages observed interactively. No real identity or login request. Disabled button alone doesn't prove validation. |
| TC05 | High / High | Essential controls available, services menu opens and expected link is present. Meaningful smoke test rather than exhaustive link presence. | Public read-only; no assertion all links work. |
| TC06 | Medium / Medium | Search for tax coordination, clear, ensure stale suggestion disappears, search again. Covers component state reset without a reload. | Adapted from original sports search; the tax clear/re-search sequence was reconfirmed interactively; distinguish live suggestions from legitimate named history. Not verified in packaged run. |
| TC07 | Critical / High | Dedicated test user logs in, completes approved MFA if required, and sees correct identity and personal area. Required authentication coverage, not equivalent to opening a form. | Explicitly skipped with blocked annotation in login.spec.ts. Need approved environment, test identity and MFA method. Never counted as pass. |
| TC08 | Medium / Medium | Search directory for nonexistent organization, then clear and verify recovery. Negative search and state recovery. | Empty list was observed; no mandatory no-results text assumed. |
| TC09 | High / Medium | Select English; check /en, editable search, services and personal-area controls. URL alone cannot establish translation. | Interactive UI verified; not full localization. |
| TC10 | High / High | Open official passport service URL directly; expand loss instructions; verify documents, consular and declaration links and well-formed consular URL. Urgent access, accordion behavior and deep-link navigation. | Interactive guidance verified. Observed duplicated absolute URL in consular href on 2026-12-16. Explicit failing assertion for malformed href; actual functional impact not established. Search for loss showed a generic suggestion, so this case intentionally uses direct service entry. |
| TC11 | High / High | Direct entry to tax service, click primary CTA, capture popup, verify tax authority identity URL, heading, ID/code and continue control. Cross-domain/new-tab handoff distinct from generic MyGov entry. | Popup and login form manually observed. No credentials submitted; post-login activity remains out of scope. |

**11 listed cases, 10 executable, 1 intentionally skipped.** TC04 checks four input values in one test. TC10 can report a genuine defect even when access is available; do not weaken the expectation to make the report green.

## Manual reproduction and known finding

- TC01: Gov.il > search `תיאום מס` > choose `עריכת תיאום מס באופן מקוון`; service path /he/service/tax-coordination-online, primary link points to secapp.taxes.gov.il/shTeumMas.
- TC10: open [travel documents](https://www.gov.il/he/service/issuing_and_extending_travel_documents), expand `הנפקת מסמכי נסיעה בעקבות אובדן, גניבה או השחתה`, inspect `לנציגות ישראל הקרובה`. Observed href contained the consular directory URL twice (including a duplicated scheme/host embedded in the query); the destination should be well-formed. Clicking did not establish reliable navigation during exploration. This is a suspected link defect, not an automation access blocker; do not claim confirmed service outage.
- TC11: open [tax service](https://www.gov.il/he/service/tax-coordination-online), click `לעריכת תיאום מס`; a new tab redirects to https://secapp.taxes.gov.il/taxes-login/login/general. It shows a heading for Tax Authority digital services, ID, permanent user code and continue. Stop here.

## Deferred coverage and why

| Scenario | Rationale / prerequisites |
|---|---|
| Successful authentication, wrong password, session expiry, logout, role isolation | High impact; require test identity, approved MFA and isolated environment; TC07 explicitly blocked. |
| Real tax coordination, financial calculations, drafts, form submissions, payments and confirmation | High impact but require authorized controlled data, test accounts and sandbox. No changes in production. |
| Additional popular services (vehicle renewal, passport appointment) | Great candidates after stabilization; avoid repeating the same discovery mechanism with many values before broadening risk coverage. Sports-driving renewal replaced due to weaker frequency evidence. |
| Search no-results, spelling, long queries, ranking | Main search has dynamic suggestions, so define expected semantics. Directory no-match already covers deterministic negative and recovery behavior; further search coverage is valuable. |
| All ID formats/checksum permutations | Prefer unit/component tests for exhaustive logic; use authorized synthetic valid IDs and avoid live authentication. |
| Accessibility, additional languages, keyboard and RTL/LTR | Important for a public portal. English switch is an initial smoke; add dedicated keyboard/focus and accessibility auditing. |
| Cross-browser and mobile | Stabilize Chromium first, then expand matrix. |
| Load/security testing | Requires explicit authorization, designated environment and performance/security criteria. |
| Internal API/DB or backend assertions | Requires contracts, observability and test access; not available in this public UI exercise. |

## Infrastructure

- TypeScript, semantic locators, web-first assertions, named steps.
- Feature specs, reusable Page Objects, typed homepage fixture and shared data. Direct service scenarios don't depend on homepage.
- Isolated per-test context/page; explicit capture of popup; per-test context owns cleanup and preserves popup for failure evidence. No shared mutable business data and no locks needed.
- Fully parallel capable, configurable workers; default two; use one for troubleshooting; do not run while access is blocked. No retries. Manual CI; low-volume permitted usage, no load.
- Screenshot, trace and HTML report; context-wide navigation diagnostics exclude query strings and attach document status/path on unexpected outcomes. Direct navigations distinguish access blocks and HTTP failures. Tags separate severity and priority; @smoke covers TC01/02/05/11.
- Do not classify an actual product regression as access blocking, nor count an intentionally skipped scenario as a pass.

## Execution evidence

Interactive exploration on Dec 15 and 16, 2026 verified original public interactions, English, invalid nine-digit ID, tax suggestions and service handoff, passport accordion and duplicated href. Typechecking and test enumeration are local build/discovery checks, not E2E execution. Initial GitHub Actions run 49634241977 failed; later local run showed "Sorry, you have been blocked". The exact security policy is unconfirmed. Stop automated live runs until access is authorized. No bypass, no hidden failures or retries. Once authorized, compare traces and HTTP status, and confirm the current suite under controlled conditions before declaring it green.

### Follow-up after the user-reported local run

User reported seven failures (TC03, TC08, TC09, TC04, TC01, TC06, TC10), three passes and one skipped. The summary does not expose individual failure causes. Manual reinspection reconfirmed directory filtering and recovery, ministry page, English switch and tax search. It exposed a test-design issue: the named browsing-history listbox can contain the same service title after clear. The updated locator targets the anonymous live suggestions listbox, so history is not mistaken for stale live results. Directory locators are scoped to the article; expected URL patterns accept an optional trailing slash; input values are asserted before downstream output. Live tests retain meaningful assertions, including the observed malformed consular href. Context-level diagnostics preserve failure evidence, including popups. Configurable two-worker default, zero retries and explicit failure evidence are intentional; no claim of live success without the full report.

Verification of the follow-up changes: TypeScript and discovery of all 11 tests passed; TC07 actually reported skipped. Four temporary browser-free probes passed using two distinct worker processes. An offline browser mock attempt failed at browser launch because the local Chromium executable was missing; it did not contact Gov.il. No claim of a passing browser suite or confirmed resolution of all seven user failures without their detailed report.
