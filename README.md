# Gov.il Playwright Automation

TypeScript + Playwright regression suite: **11 test cases, 10 executable and 1 explicitly skipped (blocked)**. Public navigation and client-side checks only; no credentials or government form submissions. See [REASONING.md](REASONING.md) for risk-based selection, manual evidence, limitations and deferred coverage.

## Run locally

When authorized access to the site is available, install Node.js 20+ and run:

```bash
npm ci
npx playwright install chromium
npm run typecheck
npx playwright test --list
npm test
```

`npm run test:headed` shows the browser; `npm run test:ui` provides interactive mode; `npm run test:smoke` runs critical smoke flows; `npm run report` opens the HTML report.

Filter by test ID or explicit severity/priority:

```bash
npx playwright test --grep TC04
npx playwright test --grep @priority:high
npx playwright test --grep @severity:critical
npx playwright test --grep @smoke
```

Severity = potential impact of failure; priority = urgency of coverage. They are separate project conventions, not measured production statistics.

## Parallel execution

Each test owns its Playwright context, page and Page Objects; scenarios are independent and read-only. The remote public service is shared. Default is one worker while access remains blocked; configure WORKERS or use `--workers=2` after access has been authorized and stability measured. Zero retries. No load testing.

## Project layout

- `tests/`: home, search, ministry directory, login and service integration specs
- `pages/`: page objects, navigations and semantic locators
- `fixtures/test.fixture.ts`: isolated homepage setup
- `utils/network.ts`: failed document navigation diagnostics
- `data/test-data.ts`: shared synthetic input and service data

## Test inventory

| ID | Severity | Priority | Scope |
|---|---|---|---|
| TC01 | High | High | Find online tax coordination via public search and verify correct service and CTA |
| TC02 | Critical | High | Government personal area leads to national identity form; empty submission disabled |
| TC03 | High | High | Filter government directory and open correct ministry |
| TC04 | Medium | Medium | Short IDs and full-length checksum-invalid input show distinct client validation |
| TC05 | High | High | Essential home controls and services menu |
| TC06 | Medium | Medium | Clear tax search and search again |
| TC07 | Critical | High | Authorized successful login; explicitly skipped, blocked by missing test account/environment/MFA |
| TC08 | Medium | Medium | Empty directory result and recovery |
| TC09 | High | Medium | English language switch and translated controls |
| TC10 | High | High | Direct entry to urgent lost-passport instructions and consular/declaration links; known malformed href observed |
| TC11 | High | High | Open tax service directly, follow CTA to new tab, verify tax identity form; no credentials |

## Evidence and CI

GitHub Actions is manually triggered; installs dependencies/browser, typechecks, runs all listed tests and uploads an HTML report. The original CI run failed; a subsequent local run showed `Sorry, you have been blocked`. Stop live runs until authorized automation access is available. Do not bypass controls or disguise failures.

On 2026-12-16, interactive browser exploration confirmed the tax search result, tax service CTA and its new-tab identity form, lost-passport instructions and a duplicated absolute URL in the consular contact link. TC10 deliberately asserts the correct link structure; it may fail until the defect is corrected. Whether the duplicate causes a functional navigation failure is not established. Interactive exploration and successful typechecking/test discovery do not constitute a passing Playwright run. See REASONING.md for full context.
