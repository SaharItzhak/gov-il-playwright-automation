# Test Selection & Risk-Based Prioritization

## 1. Objective and scope

The assignment asks for automation of central public Gov.il flows (navigation, search, element integrity) and simulation of entry to the government personal area using Playwright in JavaScript or TypeScript. This suite prioritizes the user's ability to discover the correct government service and reach the identity system. It is a focused, extensible starting point, not exhaustive certification of Gov.il.

The target is a live public environment, not an authorized test tenant. All executable cases are read-only or client-side input checks; none submits a government form, credentials, or a real identity number. The suite does not claim successful authentication.

## 2. How priorities were chosen

| Factor | Question |
|---|---|
| Business impact | Does a failure prevent a citizen from finding or accessing a service? |
| Reach | Is the flow shared across many public services or only a secondary feature? |
| Coverage | Does the case verify a real user outcome rather than merely count elements? |
| Automation feasibility | Can we establish a reliable expected result without sensitive data or destructive side effects? |
| Cost and stability | Can it be isolated, repeated at low volume, diagnosed, and maintained? |

**P0:** critical user flow or explicit high-impact requirement. **P1:** substantial capability or important validation. **P2:** meaningful secondary state or usability regression. Priorities reflect qualitative risk and the limited assignment scope, not measured usage statistics. A blocked P0 remains P0: feasibility is separate from business severity. Severity is the impact of a defect, whereas priority is the urgency of coverage; the scale is a project convention, not a universal standard.

## 3. Selected scenarios

| ID | Priority | Steps and expected result | Why selected | Feasibility / limits |
|---|---|---|---|---|
| TC01 | P0 | Search for driving-license renewal, choose the sports-driving service, verify destination, title, description and renewal link. | Covers search suggestions, navigation, content and CTA in one business flow; the exact public service is a representative search result, not an assertion of ministry ownership or popularity. Checking only result count could miss irrelevant or broken destinations. | Public, no account. The CTA destination is checked but the form is not opened/submitted. Search data and external availability can change. |
| TC02 | P0 | Select personal area, handle an optional MyGov landing screen, reach national identity and verify usable ID/password controls and inactive empty submission. | Explicit task requirement; broken cross-system redirect prevents access to personal services. | Public entry flow, verified in browser. Not proof of credential verification, MFA or session creation. |
| TC03 | P1 | Open government directory, filter by Culture and Sport, verify unrelated ministry disappears, open and verify correct ministry. | Covers a second, independent discovery mechanism. One representative ministry is more valuable than many structurally identical link clicks. | Public and read-only; uses stable business names. |
| TC04 | P1 | In identity form, enter short IDs of 1, 3 and 8 digits and a deliberately checksum-invalid nine-digit value (123456789); blur and verify the distinct error messages and disabled button. | Negative, below-boundary and full-length checksum-invalid coverage; checks client validation without a valid identity or submission. | Observed in interactive browser for the short inputs and nine-digit invalid input. No credentials are submitted. Disabled button alone is insufficient evidence because password is empty; error text is the primary assertion. |
| TC05 | P1 (smoke) | Verify core home controls and expected link destinations; open services menu and verify its all-services option. | Fast signal for deployment regressions; meaningful interaction as well as visibility checks. | Public; does not claim every element works, complete accessibility, or that every link destination is reachable. |
| TC06 | P2 | Fill search, confirm suggestions, clear, verify empty value and stale suggestion gone, then search again. | Detects state-reset defects and verifies recoverability. Lower impact because users may still manually clear input. | Public; does not wrongly require recent-history list to disappear. |
| TC07 | P0 / blocked | Use dedicated test account, submit login, perform approved MFA if required, verify authenticated identity and personal area. | End-to-end authentication is critical but cannot be claimed by a form check. | No authorized test account, designated environment, or approved MFA mechanism supplied. Planned, not counted as pass or quietly skipped. |
| TC08 | P1 | Enter a deliberately nonexistent ministry query in directory; verify result list empty; clear and verify results return. | Negative search and recovery coverage. It detects stale results or a directory that cannot recover after an empty result. | Verified publicly: the directory becomes empty rather than showing a mandatory message. No account or mutations. |
| TC09 | P1 | Open the language menu, select English, verify the /en homepage and English search, services and personal-area controls. | A public portal must be usable by non-Hebrew speakers; URL alone does not prove localization. | Interactive browser verified 2026-12-16; does not claim translation of every page or full accessibility. |

Eight executable test cases cover the requested public flows. TC04 runs four input cases inside one isolated test. TC07 is a separately documented, blocked scenario; not a hidden pass.

## 4. Why not automate everything immediately?

| Deferred scenario | Priority / rationale | Prerequisites or next step |
|---|---|---|
| Successful login, wrong password with an actual account, logout, session expiry and permissions | P0/P1; highly consequential, but authorization and authentication data are unavailable. | Dedicated test identity and test environment, approved MFA method, account isolation and cleanup. Verify correct session identity, logout and unauthorized access. Never bypass CAPTCHA, MFA or security controls. |
| Main-page search with no results; spelling, Unicode, long inputs and ranking | P1; useful additional search quality coverage. The homepage includes dynamic suggestions / AI search, so expected no-results semantics and content ranking need clarification. | Define the search contract and controlled data. Start with the existing deterministic directory no-match case. |
| Full search results page and category-menu paths | P1; useful deeper navigation. Existing search suggestion and directory flows cover critical discovery first. | Confirm stable expected results and routes. Parameterize representative service types rather than assert exact result counts. |
| Valid checksum using an authorized synthetic identity, additional format boundaries and password validation | P1; useful validation expansion, but avoid accidentally using real national IDs or account data. | Obtain approved synthetic identities and validation rules in a test environment. Client-side checks are not server-side authentication tests. |
| Government form submission and payment | P0/P1 depending on service; could create irreversible real requests or charges. | Isolated staging, test data and payment sandbox; cleanup and idempotency strategy. |
| Accessibility and additional localization / RTL | High impact on a public government portal, not a cosmetic afterthought. | English smoke is now covered; add keyboard and focus checks, automated axe scan, manual screen reader testing, localization matrix. Prioritize core flows. |
| Cross-browser and responsive/mobile | Important for users, but multiply the execution matrix before core flows are stable. | Stabilize Chromium, then add Firefox/WebKit and supported mobile viewports. |
| API / component / unit tests | Higher coverage at lower cost for business logic; public APIs and internal specifications were not provided. | Obtain authorized API contracts and test environment; shift validation and filtering to lower layers, keep a small E2E suite. |
| Performance and security testing | Important but require separate authorization and measurable SLAs. | Dedicated environment and agreed traffic/error thresholds; no load tests or credential attacks against production. |
| News carousel, all page images and cosmetic details | Lower relative impact for this assignment, dynamic content creates maintenance cost. | Add targeted checks when defects affect a critical task or accessibility; visual snapshots only with stable baselines. |

If a controlled test environment supports mocking an identity provider, mock-based UI tests can exercise post-login rendering and error handling. Such tests must be explicitly labeled simulated/stubbed; they are not evidence that live authentication works.

## 5. Infrastructure choices

- **TypeScript and Playwright** match the assignment. Use semantic role/name locators and web-first assertions rather than positional indexes or fixed sleeps.
- **Page Objects + a typed fixture** centralize selectors, open a fresh page per test and keep tests independent. Business assertions verify destinations and visible outcomes; `test.step` reports where a journey broke.
- **Configurable parallelism, zero retries, manual CI only:** fully parallel tests, one worker by default while automation access is blocked; the CLI or WORKERS can override the default. Each test owns its browser state and uses read-only flows; no mutable test data is shared. The public site remains a shared external dependency. Start at low concurrency and increase only after verifying stability and approved usage limits. The user subsequently reported a local run showing `Sorry, you have been blocked`. Treat it as an environment/access blocker; stop live execution and request an approved test environment or automation access. Parallel live stability is not yet established; historical CI failures do not establish rate limiting. No load testing or masking failures. Reproducible installs use the lockfile and `npm ci`.
- **Feature-focused specs and Page Objects:** one file per domain/page, reusable typed fixture for setup, a small network diagnostics utility and centralized synthetic test data. No base class, lock or generic wrapper unless a concrete need arises.
- **Trace, screenshot and HTML report on failure**, and sanitized HTTP status/path diagnostics for failing document navigation. No credentials or government IDs are stored or submitted.
- **Smoke selection** via `@smoke` (TC01, TC02, TC05). In an authorized staging environment, smoke can gate deployment and a larger regression suite can run after changes / nightly. Avoid treating public production availability as a code-change gate.
- **No invented success:** third-party outages, non-success HTTP responses, CAPTCHA or selector mismatches remain visible failures. Do not bypass security controls or turn failures into skips. Use a report to distinguish application, environment and automation defects.

## 6. Evidence and current limitations

Before implementing the original cases, browser exploration on 2026-12-15 verified the original public interactions, including the optional MyGov landing screen, short-ID error at lengths 1/3/8, and empty-directory filter recovery. On 2026-12-16, interactive browser exploration confirmed English navigation and the exact nine-digit invalid-ID message for 123456789. Browser exploration is not the same as running the packaged suite end-to-end.

The first GitHub Actions run (commit before the landing-screen fix) installed Chromium, passed type checking, but all six then-existing tests failed: four on unsuccessful home-page responses, one on missing service heading, and one because the identity flow stayed on the MyGov landing screen. The landing branch was then implemented and HTTP diagnostics improved. The remaining site/runner issues were not proven fixed. The first run is available in Actions as run 49634241977.

Run locally (prefer headed mode initially), inspect the report, then repeat only if appropriate to confirm stability. Once authorized authentication data and a controlled test environment are provided, extend the suite with TC07. Do not claim a green run of the revised suite until it is actually observed.
