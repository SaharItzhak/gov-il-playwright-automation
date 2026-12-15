# Gov.il Playwright Automation

A TypeScript + Playwright read-only regression suite for six public user journeys. The project uses Page Objects, isolated browser contexts, explicit expectations, one worker, and no automatic retries.

## Run locally (Windows / macOS / Linux)

Install Node.js 20+ and Git, then:

```bash
npm install
npx playwright install chromium
npm run typecheck
npm test
```

Use `npm run test:headed` to watch in the browser, `npm run test:ui` for interactive mode, `npm run test:smoke` for the smoke subset, and `npm run report` for the HTML report.

## Test plan

| ID | Scenario | Priority | Expected outcome | Rationale |
|---|---|---|---|---|
| TC01 | Search for driving license renewal; select sports result | P0 | Correct service title, description and renewal link | Core search and navigation |
| TC02 | Open personal area | P0 | Redirect to login.gov.il and ID/password form displayed | Critical integration and explicit assignment requirement |
| TC03 | Filter directory by Culture and Sport Ministry | P1 | Correct ministry returned; unrelated ministry removed; correct landing page | Independent directory navigation and filtering |
| TC04 | Enter short ID 123, then blur | P1 | Short-ID validation and disabled submit | Negative form behavior without submitting credentials |
| TC05 | Check home page core controls | P1 | Search editable, links visible with correct destinations, buttons enabled | Fast smoke check |
| TC06 | Clear filled search and repeat | P2 | Query cleared, suggestions reset, search works again | UI state regression |
| TC07 | Successful authenticated login through MFA, if required | P0 / BLOCKED | Authenticated personal area shown | No authorized test identity, environment, or approved MFA mechanism supplied |

TC07 is documented rather than reported as passed or silently skipped. It requires authorized test credentials and a supported MFA flow in a designated environment. TC04 validates the client UI; it is not an assertion about server-side authentication. TC01 stops before submitting an application, and its renewal link assertion checks its target, not the external form's availability.

### Scope and risk

Prioritize service discovery and entry to identity over decorative content, dynamic news, exhaustive link crawling and all browser/language combinations. Accessibility and mobile coverage are important follow-up work; visual checks alone do not establish accessibility compliance. No load testing, real ID numbers, real credentials, OTP requests, account changes or government form submissions. Public pages/search index and identity service may change or block automated traffic; a passing suite cannot be guaranteed. Check the HTML report if a test fails and distinguish site failure from selector/environment failure.

### Test evidence

The public paths and locator labels were explored in a browser on 2026-12-15. The actual standalone suite must be run in the target environment; a blocked network, CAPTCHA or changed site should surface as a failure rather than be bypassed. Artifacts are generated only for public pages and synthetic data.
