# Project A retrospective: a Playwright suite you can defend

Project A is the practical track of the Agentic QA Engineer program: build a Playwright and TypeScript suite against Toolshop and understand every decision well enough to defend it. This document closes the project. It records what the suite covers, what it leaves out on purpose, the decisions behind it and the answers I would give in an interview.

Project A is the first of three connected projects. Project B builds an agentic QA system on top of this framework, and Project C evaluates AI-based applications. This document closes Project A only.

- Repository: <https://github.com/BasiMontes/qa-automation-framework>
- CI: <https://github.com/BasiMontes/qa-automation-framework/actions/workflows/playwright.yml>
- Coverage table: [`README.md`](../README.md#what-is-covered)

If you have five minutes, read "Result at close", "What it does not cover" and "Interview script". The rest is detail for review.

## Result at close

| Item | Value |
| --- | --- |
| Tests | 18: 13 browser tests, 5 API tests, in 8 spec files |
| Stack | Playwright 1.65, TypeScript 7 in strict mode, Node.js 22 |
| Target | Local Toolshop stack, images pinned by digest |
| Gate | Type check and both test projects on every push and pull request |
| Evidence | Trace and screenshot on failure, HTML report kept for 14 days |
| CI run at close | [48046994321](https://github.com/BasiMontes/qa-automation-framework/actions/runs/48046994321), test step: 18 passed in 20.9 s |

## What it covers

The README lists every spec. This table states the risk each journey covers.

| Journey | What the suite proves |
| --- | --- |
| Search | A query returns exactly the four matching products, and the caption names the query. |
| Product detail | The page shows the name and price of the product that was opened. |
| Login | Valid credentials land on the account page with the customer name in the header. Invalid credentials show the error and stay on the login page. |
| Session | A customer registered through the API opens `/account` with their name. |
| Cart | The header link opens checkout. Adding a product shows its title, quantity and line price. A quantity change updates the line total and the badge. Removing the only product empties the cart. |
| Checkout, billing | Continue stays disabled without a house number and enables after the postcode lookup. Completing the step moves the wizard to payment. |
| Checkout, payment | Finish stays disabled until a payment method is chosen. Cash on delivery completes payment and creates an invoice. The confirmation contains the invoice number returned by `POST /invoices`. |
| API, products | Search returns the four catalog entries. An unknown id returns 404 with the error body. |
| API, authentication | Valid credentials return a token. A new customer can register and then log in. Invalid credentials return 401. |

Framework capabilities behind those journeys:

- `pages/` holds one page object per route or wizard, with lazy `readonly` locators and actions named after user intent.
- `components/` holds cross-page regions. The header owns the cart link and badge.
- `fixtures/test.ts` injects page objects, API clients, a unique session and the two checkout preconditions.
- `api/` holds clients that return `APIResponse` and contain no assertions.
- `config/` resolves the UI and API base URLs from environment variables with local defaults.
- `data/` builds a unique customer per call, so tests never share an account, cart or invoice.
- `docker/` pins the Toolshop stack by digest and re-seeds the database on every `toolshop:up`.
- `tsconfig.json` and `npm run typecheck` add a static gate that Playwright does not provide.
- `.github/workflows/playwright.yml` runs the same steps on every push and pull request.

## What the work surfaced

Building the suite surfaced these application behaviors:

| Finding | How it was handled |
| --- | --- |
| The checkout cart template reads `cart.cart_items` before `getCart()` resolves. A client-side navigation can render a blank step and log a `TypeError`. | Documented as an upstream bug. Tests enter with a full document load, and the header link is covered with a URL assertion. |
| The product page fires the add-to-cart request without awaiting it, so a following navigation can abort it. | `ProductDetailPage.addToCart()` waits for the `POST /carts/{id}` response and throws on a failed status. |
| The billing form is patched by an asynchronous `GET /users/me`. A late response can clear a house number typed before it lands, and the postcode lookup never fires. | `CheckoutPage.setHouseNumber()` waits for the prefill, then for the lookup response, then for the form to apply the returned address. |
| The postcode lookup rewrites street, city and state with its own dataset. The invoice API validates the city and country pair and rejects the profile address. | Tests do not pin the profile address. They submit the address the lookup produced. |
| The payment step enables Finish as soon as a method is selected, even with empty method fields. The server returns 422 and the UI shows a generic "Unknown error". | The gate that matters is covered. Method-specific validation is documented as a gap, not asserted as correct behavior. |

## What it does not cover

This is the honest scope boundary. Some gaps are deliberate, some are deferred.

| Gap | Status | When I would add it |
| --- | --- | --- |
| Firefox and WebKit | Deliberate. Three engines triple the E2E run against a dev-mode Angular server, and the defects found so far were asynchronous or API-level, not engine-specific. | When the product declares a browser matrix or an engine-specific defect appears. |
| Payment methods other than cash on delivery | Deferred. The gate is covered. The method-specific fields and their validation are not. | Next checkout increment. |
| Mobile, visual regression and accessibility | Out of scope. The suite runs desktop Chrome. Trace screenshots are evidence, not comparison, and `data-test` says nothing about screen readers. | When mobile traffic, visual stability or accessibility is a requirement. |
| Performance and security testing | Out of scope. Both need different tools, environments and expertise. | When the product has latency budgets or a security program. |
| API depth | Partial. Five tests check selected status codes and fields. There is no schema validation and no negative matrix. | When the API is a product surface with its own contract. |
| Unit and component tests | Out of scope. This repository tests the deployed system through its UI and API. | In the application repository, with the developers. |
| Environments beyond local | Partial. `E2E_BASE_URL` and `API_BASE_URL` point the suite at another host, but there is no staging configuration, secret management or data strategy. | When a staging environment exists. |
| Parallel workers and sharding | Deliberate. One worker is the fastest configuration measured against this image. | When the system under test serves a production build or the suite is split by project. |
| Test data lifecycle | Partial. Each test gets a unique customer and the seed resets the database. There is no per-test cleanup and no database assertion. | When tests write shared data or need to verify persistence. |
| Lint, formatting and flake trend | Not covered. Type checking is the only static gate. Retries and traces exist, but no dashboard tracks flake over time. | Lint and format next. Flake metrics when the suite grows. |
| Requirements traceability | Not covered. There are no requirement IDs, no test management link and no coverage report by requirement. | Module 2, when specifications exist. |
| The agentic layer | Not covered. This is Project A: a deterministic suite that an agent can later operate, review or extend. | Modules 3 to 6. |

## Decisions I would defend

### The system under test is pinned by digest

The suite runs against a local Docker stack with images pinned by digest and a database re-seeded by `npm run toolshop:up`. The public demo is optional through environment variables. A shared demo can change under the suite, apply bot protection and mix my data with other people's data. The cost is a Docker requirement and deliberate image updates, which I accept for a system I can trust. CI starts the same stack the laptop starts.

### Locators use the application's test contract

Toolshop ships seven locales. A locator built on visible text breaks when the language changes, and `data-test` does not. The cost is that `data-test` does not prove role, name or accessibility. Where semantics are the point, I would add `getByRole` assertions or an accessibility check instead of treating the test id as a substitute.

### Page objects describe intent, tests own the oracle

Locators are `readonly` and lazy, the `page` is private, and actions are named after what the user does. Assertions about data, totals or messages stay in the test, so one page object serves several scenarios and a failure points at the test line.

The official POM guide keeps an `expect` inside `getStarted()`. That is a readiness postcondition, not a business assertion. This project enforces the same contract with waits: methods that depend on a server response wait for it and throw on a failed status, while the test still owns the business assertion. If a method ever needs a readiness expectation, I would allow it. I would not move a business assertion into the page object.

### Fixtures compose setup, and sessions are created through the API

Typed fixtures inject page objects and clients. `checkoutAtBilling` and `checkoutAtPayment` encode the two checkout preconditions. The `session` fixture registers a unique customer through the API, logs in and writes the token into `localStorage`.

Registering through the UI in every test would add seconds and couple unrelated scenarios to the login form. The login spec still drives the form with valid and invalid credentials. The cost is a fixture graph a reader must follow, which is why the fixture names state the precondition.

### UI and API tests are separate projects

The `chromium` project points `baseURL` at the UI. The `api` project points it at the API and starts no browser. API clients get their own `APIRequestContext` because reusing the page project's `request` fixture would send API calls to the Angular dev server. Clients return `APIResponse` and hold no assertions, so tests decide what matters.

The cost is two concepts to explain. The benefit is that a failing API call cannot be confused with a UI failure, and the API suite stays fast.

### One worker is a measurement, not a default

The upstream UI image serves Angular in development mode. Four workers saturated its main thread, made the suite slower and ended red. One worker passed in about 17 s locally and 20.9 s in CI. The tradeoff is no parallelism. That is a property of this image, not a rule I would carry to a product that serves a production build. I would re-measure and shard there.

### Failure evidence is part of the framework

`trace: retain-on-failure` records every attempt and keeps the one that failed, locally and in CI. `screenshot: only-on-failure` is cheap and visible. Video is off because the trace already has DOM snapshots, network, console and screenshots. The cost is recording overhead and artifact storage. The benefit is that a red build arrives with the evidence needed to explain it.

### Type checking is a separate gate

Playwright transpiles specs and does not type-check them. `npm run typecheck` runs `tsc --noEmit` with `strict`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch` and `noUncheckedIndexedAccess`.

It caught a real bug. `finishAndWaitFor` declared `APIResponse` while `page.waitForResponse` returns `Response`, and the tests passed anyway. The cost is one more CI step. The benefit is that type errors fail before a browser starts.

### Checkout is modeled as the application's state machine

Checkout is one route with four wizard steps, so one page object exposes the steps instead of four objects sharing a URL. Payment confirms twice: `submitPayment()` posts `/payment/check` and `placeOrder()` posts `/invoices`. The order test asserts that the confirmation contains the invoice number returned by the API. The cost is a larger page object. I would split it if the steps became independent routes or if it kept growing.

### Races are fixed at the source, never with sleeps

The billing form is patched by an asynchronous `GET /users/me`. In one run, the response arrived after the test typed the house number, cleared it, and the postcode lookup never fired. The trace showed the fill at 11.857 s and the profile responses at 11.910 s and 12.114 s. `setHouseNumber()` now waits for the prefill, then for the lookup response, then for the form to apply the returned address.

A sleep would have hidden the cause and slowed every test. The cost is more code in the page object. The benefit is a deterministic test and a documented application behavior.

## Interview script

### The 60-second walkthrough

"I built a Playwright and TypeScript suite for Toolshop with 18 tests, 13 through the browser and 5 through the API. The suite runs against a local Docker stack pinned by digest, so the target does not change under me. Page objects hold lazy locators and intent actions, fixtures inject page objects and API clients, and tests own the assertions. A session fixture creates a unique customer through the API for each test. CI type-checks the suite, starts the stack, runs both projects and uploads the HTML report with traces on failure. The hard parts were not the happy path. They were the asynchronous prefill in checkout, the two-step payment confirmation and proving the suite was stable with repeated runs."

### Why Playwright?

Auto-waiting and web-first assertions remove most manual waits. The trace viewer gives DOM snapshots, network and console for a failure. `APIRequestContext` lets UI and API tests share one runner and one report, and typed fixtures fit TypeScript. The cost is a younger ecosystem than Selenium, with fewer third-party integrations and language bindings, but the requirements fit.

### Why `data-test` instead of user-facing locators?

Toolshop ships seven locales. Text and role names change with the language. `data-test` is an explicit contract and stays stable. The tradeoff is that it does not prove the UI is accessible. For flows where semantics matter, I would add `getByRole` assertions.

### How do you know the suite is stable?

I ran the checkout spec with `--repeat-each=5` (20 tests) and the full suite with `--repeat-each=2` (36 tests), all green. I fixed one real race using trace timings, not a sleep. CI retries are a signal to investigate, not a way to hide flake, and the suite is green without needing them.

### Why one worker?

I measured it. Four workers saturated the dev-mode Angular server, the suite took longer and failed. One worker passed in about 17 s locally and 20.9 s in CI. This is a property of the system under test image, not a general rule. With a production build I would re-measure and shard.

### Why create users through the API?

Registering through the UI in every test adds seconds and couples unrelated scenarios to the login form. The API creates an isolated customer, and the token goes into `localStorage`. The login spec still drives the form with valid and invalid credentials, so the UI path is covered.

### What is the weakest part?

Payment breadth. Only cash on delivery completes an order. The method-specific fields and their validation are untested, and the app returns a generic error, which makes the gap visible. After that, API contract depth.

### What would you do first on a real product?

Map the critical journeys and agree on environments and test data. Add contract checks where the API is a product surface. Measure before changing parallelism. Add cross-browser only where traffic justifies it. Keep the gate fast and the failure evidence useful.

### What did you get wrong?

I shipped without a type gate until late. When I added it, it caught a real type error. I also stated an absolute rule about page objects and assertions, then found that the official guide keeps a readiness expectation inside a method. The rule became "business assertions in tests, readiness postconditions allowed", which is the defensible version.

## What I would change next time

- Add lint and formatting from the first commit. Type checking alone is not enough.
- Order coverage by risk from the start. Payment arrived after cart and billing, when it was the largest remaining risk.
- Keep a flake log from the first red run. A single trace explains one failure; a log shows whether the same failure repeats.

## Verify it yourself

```bash
npm ci
npm run toolshop:up
npm run typecheck
npm test
```

Expected result: 18 passed. The CI run at close is linked at the top of this document.

## Next

Project A is closed. The framework backlog, in risk order, is payment method validation, API schema checks, lint and formatting, an optional cross-browser job and a flake trend. That backlog feeds Project B.

The portfolio continues with two connected projects:

- Project B, Agentic QA System: agents that analyze requirements, identify scenarios, design cases, generate and review automation, run tests, analyze results and propose fixes. The planned stack is Python, model APIs, Pydantic, MCP, GitHub, Playwright, Docker and human-in-the-loop.
- Project C, AI Testing & Evaluation: evaluate AI-based applications for accuracy, relevance, hallucinations, consistency, robustness, safety, structured output, performance and cost, using datasets, deterministic metrics, LLM-as-a-judge, human evaluation and regression reports.

See [`projects-b-c.md`](projects-b-c.md) for the detailed scope, architecture and first increments of both projects.
