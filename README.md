# QA Automation Framework

[![Playwright Tests](https://github.com/BasiMontes/qa-automation-framework/actions/workflows/playwright.yml/badge.svg?branch=main)](https://github.com/BasiMontes/qa-automation-framework/actions/workflows/playwright.yml)

End-to-end and API test automation for [Toolshop](https://practicesoftwaretesting.com/), built with Playwright and TypeScript.

## Stack

- [Playwright Test](https://playwright.dev/docs/test-intro) 1.65
- TypeScript
- Node.js 22
- GitHub Actions

## What is covered

| Layer | Scenario | Spec |
| --- | --- | --- |
| UI | Product search returns only matching results | `tests/e2e/search.spec.ts` |
| UI | Product detail shows the selected name and price | `tests/e2e/product-detail.spec.ts` |
| UI | Valid credentials sign the user in (local only) | `tests/e2e/login.spec.ts` |
| UI | Invalid credentials show an error | `tests/e2e/login.spec.ts` |
| API | Search returns the matching catalog entries | `tests/api/products.spec.ts` |
| API | Unknown product id returns 404 | `tests/api/products.spec.ts` |
| API | Valid credentials return an access token | `tests/api/auth.spec.ts` |
| API | Invalid credentials are rejected | `tests/api/auth.spec.ts` |

The UI tests run against `https://practicesoftwaretesting.com` on Chromium. The API tests run against `https://api.practicesoftwaretesting.com` without launching a browser.

## Project structure

```
api/            API clients
fixtures/       typed test fixtures (page objects and API clients)
pages/          page objects
tests/e2e/      browser tests  -> chromium project
tests/api/      API tests      -> api project
.github/        CI workflow
```

## Getting started

Requires Node.js 22 or newer.

```bash
npm install
npx playwright install chromium
npm test
```

Useful commands:

```bash
npm test -- --project=api   # API tests only
npm test -- --project=chromium
npm run test:headed         # watch the browser
npm run test:ui             # Playwright UI mode
npm run test:report         # serve the last HTML report
```

## Test evidence

- `trace: retain-on-failure` keeps the trace of the attempt that failed, locally and in CI.
- `screenshot: only-on-failure` attaches a screenshot to failed tests.
- The HTML report opens automatically on failure and can be served with `npm run test:report`.
- Traces are opened with `npx playwright show-trace <path-to-trace.zip>`.

## Continuous integration

Every push and pull request to `main` runs both projects on Ubuntu:

1. `npm ci`
2. `npx playwright install --with-deps chromium`
3. `npx playwright test`
4. Upload `playwright-report/` as an artifact, even on failure

GitHub sets `CI=true`, which enables retries, a single worker and `forbidOnly` from `playwright.config.ts`.

## Design notes

- Selectors use the application's `data-test` attributes, which stay stable across the seven locales Toolshop supports. `testIdAttribute` is configured once.
- Page objects expose locators and user-intent actions; assertions stay in the tests so the same page can serve several scenarios.
- Page objects and API clients are injected through typed fixtures, so tests declare what they need instead of constructing it.
- UI and API tests live in separate Playwright projects with their own `baseURL`, so each layer runs in the right context.

## Known constraints

Toolshop is a shared public demo, and some specs pin catalog data (for example, the four products returned for `pliers`, or the price of Combination Pliers). If the demo data changes, those tests fail loudly instead of passing silently.

Cloudflare protects the demo and challenges authenticated routes from datacenter IPs. The valid-login UI test is skipped in CI (`test.skip`), and the same contract is covered by the API auth tests; run the UI login locally. The durable fix is running Toolshop in a controlled environment, where no bot protection sits between the tests and the application.
