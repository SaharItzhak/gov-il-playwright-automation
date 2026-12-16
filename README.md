# Gov.il Playwright Automation

A TypeScript + Playwright read-only regression suite covering eight executable public test cases. It uses Page Objects, a typed test fixture, isolated browser contexts, web-first assertions, named steps, configurable parallel workers (default: one) and zero retries.

**See [REASONING.md](REASONING.md) for the full risk-based test plan, why each case was chosen, deferred scenarios, design decisions and current execution limitations.**

## Run locally (Windows / macOS / Linux)

Install Node.js 20+ and Git, then:

```bash
npm ci
npx playwright install chromium
npm run typecheck
npm test
```

For initial troubleshooting use `npm run test:headed` to watch in the browser. Use `npm run test:ui` for interactive mode, `npm run test:smoke` for critical smoke flows, and `npm run report` for HTML results. Run one case with `npx playwright test --grep TC04 --headed`.

## Parallel execution and project layout

Each test has its own browser context, page and Page Object instances. Tests are read-only and have no ordering dependencies; no locks are necessary for the current scenarios. The remote public service is shared, so the default is a conservative single worker while access is blocked, not a load test.

```bash
npx playwright test --workers=1
npx playwright test --workers=2
```

Set the `WORKERS` environment variable or use the Playwright CLI flag to override the default. Only increase concurrency after measuring stability and within the site's approved usage limits.

- `tests/`: feature-focused specs (home, search, directory, login)
- `pages/`: one Page Object per page
- `fixtures/test.fixture.ts`: per-test setup
- `utils/network.ts`: document navigation failure diagnostics
- `data/test-data.ts`: shared values and synthetic inputs

## Executable scope

| ID | Priority | Expected outcome |
|---|---|---|
| TC01 | P0 | Search leads to the correct sports-driving license renewal service |
| TC02 | P0 | MyGov leads to the national identity form; empty submission disabled |
| TC03 | P1 | Directory filtering leads to the correct ministry |
| TC04 | P1 | Short IDs and a nine-digit checksum-invalid ID show distinct validation messages |
| TC05 | P1 | Essential home controls and services menu are usable |
| TC06 | P2 | Clear query and search again |
| TC08 | P1 | Nonexistent directory query returns no results; clearing restores results |
| TC09 | P1 | English language selection changes the URL and core controls to English |
| TC07 | P0 / blocked (plan only) | Real successful authentication requires an authorized test account/environment and approved MFA flow |

## CI and evidence

GitHub Actions workflow `Playwright public smoke` is manually triggered and runs all eight public tests. It uses `npm ci`, installs Chromium, type-checks, runs tests with one worker by default and publishes an HTML report even on failure. `npm run test:smoke` runs only the smoke subset.

The initial CI run of the earlier six-case version failed on public page availability, missing service heading and the optional MyGov landing screen (see REASONING.md). The landing-screen handling has since been corrected. The revised suite's local type check and test enumeration are not evidence of a green live run. A subsequent local run by the user displayed `Sorry, you have been blocked`; this is an observed access blocker, not a green test run. The exact security policy is unconfirmed. Stop live runs until authorized automation access is available. If the real site returns a non-success status, changes, or requires a security challenge, report it rather than bypass it.

No production form submissions, real IDs, passwords, OTP requests, or load testing. TC04 checks client validation messages (including a checksum-invalid nine-digit input, never submitted), not server-side credential authentication. TC01 verifies the renewal link, not submission of a government application.
