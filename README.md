# QA Automation Framework

[![Playwright Tests](https://github.com/BasiMontes/qa-automation-framework/actions/workflows/playwright.yml/badge.svg?branch=main)](https://github.com/BasiMontes/qa-automation-framework/actions/workflows/playwright.yml)

End-to-end and API test automation for [Toolshop](https://practicesoftwaretesting.com/), built with Playwright and TypeScript.

Project A is closed. The retrospective covers what the suite does and does not cover, the decisions behind it and an interview script: [`docs/project-a-retrospective.md`](docs/project-a-retrospective.md). The program continues with Project B, an agentic QA system, and Project C, AI testing and evaluation. Their scope and first increments are in [`docs/projects-b-c.md`](docs/projects-b-c.md).

## Stack

- [Playwright Test](https://playwright.dev/docs/test-intro) 1.65
- TypeScript 7 (strict, checked with `tsc --noEmit`)
- Node.js 22
- Docker Compose (local Toolshop stack)
- GitHub Actions

## What is covered

| Layer | Scenario | Spec |
| --- | --- | --- |
| UI | Product search returns only matching results | `tests/e2e/search.spec.ts` |
| UI | Product detail shows the selected name and price | `tests/e2e/product-detail.spec.ts` |
| UI | Valid credentials sign the user in | `tests/e2e/login.spec.ts` |
| UI | Invalid credentials show an error | `tests/e2e/login.spec.ts` |
| UI | A freshly registered customer opens their account | `tests/e2e/session.spec.ts` |
| UI | The header cart link opens the checkout | `tests/e2e/cart.spec.ts` |
| UI | Adding a product shows it in the cart with its price | `tests/e2e/cart.spec.ts` |
| UI | Changing the quantity updates the line total and the cart badge | `tests/e2e/cart.spec.ts` |
| UI | Removing the only product empties the cart | `tests/e2e/cart.spec.ts` |
| UI | Billing address stays blocked until the house number is set | `tests/e2e/checkout.spec.ts` |
| UI | Completing the billing address moves checkout to payment | `tests/e2e/checkout.spec.ts` |
| UI | Payment stays blocked until a method is chosen | `tests/e2e/checkout.spec.ts` |
| UI | Completing checkout creates an order with an invoice number | `tests/e2e/checkout.spec.ts` |
| API | Search returns the matching catalog entries | `tests/api/products.spec.ts` |
| API | Unknown product id returns 404 | `tests/api/products.spec.ts` |
| API | Valid credentials return an access token | `tests/api/auth.spec.ts` |
| API | A new customer can register and then log in | `tests/api/auth.spec.ts` |
| API | Invalid credentials are rejected | `tests/api/auth.spec.ts` |

The tests run against a local Toolshop stack: `http://localhost:4200` for the UI and `http://localhost:8091` for the API. Both `baseURL` values can be overridden with `E2E_BASE_URL` and `API_BASE_URL` to target another environment.

## Project structure

```
api/            API clients
components/     shared UI regions (header)
config/         environment configuration shared by the config and fixtures
docs/           retrospective and B/C roadmap
docker/         local Toolshop stack (Docker Compose)
fixtures/       typed test fixtures (page objects, API clients, session)
pages/          page objects
scripts/        helper scripts used by npm commands
tests/e2e/      browser tests  -> chromium project
tests/api/      API tests      -> api project
.github/        CI workflow
```

## Getting started

Requires Node.js 22 or newer and Docker with Compose.

```bash
npm install
npx playwright install chromium
npm run toolshop:up   # start Toolshop and seed its database
npm test
```

`npm run toolshop:up` starts the containers, waits for the database, re-seeds it from scratch and waits until the UI and the API answer. It is safe to re-run: the seed resets the data so each session starts from the same catalog.

Useful commands:

```bash
npm run toolshop:up         # start Docker stack + seed
npm run toolshop:down       # stop containers, keep database volume
npm run toolshop:reset      # stop containers and delete the database volume
npm test -- --project=api   # API tests only
npm test -- --project=chromium
npm run test:headed         # watch the browser
npm run test:ui             # Playwright UI mode
npm run test:report         # serve the last HTML report
npm run typecheck           # type-check the suite without running it
```

## Local Toolshop stack

`docker/docker-compose.yml` runs the public Toolshop images locally:

| Service | Image | Port |
| --- | --- | --- |
| `angular-ui` | `practice-software-testing-sprint5-ui:2.5` | 4200 |
| `web` (nginx) | `nginx:1.23.3-alpine` with `docker/vhost.conf` | 8091 |
| `laravel-api` | `practice-software-testing-sprint5-api:2.5` | internal |
| `mariadb` | `alpine-mariadb:10.6.11` | internal |

Images are pinned by digest, so a new upstream tag cannot silently change the system under test. To update the stack, change the digest deliberately and re-run the suite.

## Test evidence

- `trace: retain-on-failure` keeps the trace of the attempt that failed, locally and in CI.
- `screenshot: only-on-failure` attaches a screenshot to failed tests.
- The HTML report opens automatically on failure and can be served with `npm run test:report`.
- Traces are opened with `npx playwright show-trace <path-to-trace.zip>`.

## Continuous integration

Every push and pull request to `main` runs both projects on Ubuntu:

1. `npm ci`
2. `npm run typecheck`
3. `npx playwright install --with-deps chromium`
4. `npm run toolshop:up` (start the stack and seed the database)
5. `npx playwright test`
6. Upload `playwright-report/` as an artifact, even on failure

The tests run against the Docker stack inside the runner, not the public demo, so no bot protection or shared environment sits between the suite and the application.

GitHub sets `CI=true`, which enables retries and `forbidOnly`. The suite also runs one worker locally: the upstream UI image serves Angular in dev mode, and concurrent browsers saturate its main thread until page loads exceed the assertion timeouts. One worker is both the stable and the fastest wall-clock configuration here.

## Design notes

- Selectors use the application's `data-test` attributes, which stay stable across the seven locales Toolshop supports. `testIdAttribute` is configured once.
- Support code lives outside `tests/`: `pages/`, `components/`, `api/`, `fixtures/`, `config/` and `data/` are outside `testDir`, so Playwright discovers and runs specs only.
- Page objects expose `readonly` locators created in the constructor and actions named after user intent (`searchFor`, `openProduct`). Playwright locators are lazy, so building a page object describes where to look without freezing the DOM. The `page` stays private; URL assertions such as `toHaveURL` remain in the tests because the URL is a scenario expectation, not page content.
- Page objects carry no business assertions; the test owns the oracle. The official POM guide does keep an `expect` inside `getStarted()`, but it is a postcondition (the navigation landed), not the scenario's assertion. This project enforces postconditions with explicit waits (`waitForResponse`, `waitForFunction`) inside the page object and leaves `expect` to the tests: a readiness expectation in a method is acceptable, a business assertion is not.
- Page objects and API clients are injected through typed fixtures, so tests declare what they need instead of constructing it. No spec calls `new HomePage(page)`: construction lives once in `fixtures/test.ts`.
- TypeScript runs in strict mode with `noUnusedLocals`, `noUnusedParameters` and `noUncheckedIndexedAccess`, checked by `npm run typecheck`. Playwright transpiles spec files without type checking, so this is a separate gate locally and in CI.
- UI and API tests live in separate Playwright projects with their own `baseURL`, so each layer runs in the right context.
- API clients use a dedicated `APIRequestContext` with the API `baseURL`. The project `baseURL` points at the UI in the chromium project, so reusing the `request` fixture there would send API calls to the Angular dev server.
- The `session` fixture registers a unique customer per test through the API, logs in and injects the token into the browser context. Tests that need an account start authenticated and never share state with parallel tests. One UI login test still exercises the form itself.
- Cross-page UI regions live in `components/`. The header owns the cart badge and the cart link, so cart flows do not reach into page-specific objects for global navigation.
- The product page fires the add-to-cart request without awaiting it. `ProductDetailPage.addToCart()` waits for that response before returning, so a following navigation cannot abort the request and leave the cart empty.
- The cart tests run as a freshly registered customer, so each server-side cart is isolated from every other test running in parallel.
- The remove control has no `data-test` attribute. `CheckoutPage` scopes it to the product row instead of using a global selector, so the locator still means "remove this product".
- Checkout is one route with four wizard steps. `CheckoutPage` models the route and exposes each step, instead of one page object per step sharing the same URL.
- The checkout specs start from `checkoutAtBilling` and `checkoutAtPayment` fixtures. They register a customer, add one product and advance the wizard to the state under test, so the setup lives once and each spec declares where it starts.
- The billing address starts prefilled from the customer profile; only the house number is missing. Filling it triggers the local postcode lookup, which rewrites street, city and state, so the tests do not pin the generated address. The prefill comes from an asynchronous `/users/me` request that patches the whole address group: a late response clears a house number typed before it lands, so `CheckoutPage.setHouseNumber()` waits for the prefill, then waits for the lookup response and for the form to apply it.
- Payment confirms twice. The first click posts `/payment/check` and the step shows "Payment was successful"; the same button then posts `/invoices` and the wizard is replaced by the invoice confirmation. `CheckoutPage` exposes `submitPayment()` and `placeOrder()` as separate actions, and the order test asserts that the confirmation contains the invoice number returned by the API.

## Known constraints

The checkout cart template reads `cart.cart_items` before `getCart()` resolves. A client-side navigation to `/checkout` can render a blank step and log `TypeError: Cannot read properties of undefined (reading 'cart_items')`; the component initializes `cart` as `undefined` and the template has no guard. Tests enter the checkout with a full document load (`CheckoutPage.goto()`), which renders deterministically, and cover the header link with a URL assertion. This is an upstream application bug in Toolshop 6.0.0, not a suite issue.

Some specs pin catalog data (for example, the four products returned for `pliers`, or the price of Combination Pliers). The local seed makes that data deterministic; if the seed changes upstream, those tests fail loudly instead of passing silently.

The local stack pins image digests for reproducibility. Updating Toolshop is a deliberate change: bump the digest, re-run the suite and review what moved.

The upstream UI image serves Angular in development mode. Every document load executes the module graph and blocks the main thread, so the suite runs one browser worker. Raising parallelism saturates the CPU and makes page loads slower, not faster.

The payment step enables `finish` as soon as any payment method is selected, even when the method-specific fields are empty. The app only fails server-side and renders a generic "Unknown error", so the suite covers the gate that matters (disabled until a method is chosen) and completes the order with cash on delivery.

Registration validates the password against a public breach corpus, so creating test customers needs outbound internet. If that service is unavailable, registration fails loudly. Each session test creates a customer; `npm run toolshop:up` resets the database and clears them.
