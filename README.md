# ShopGuard Automation

[![Playwright Tests](https://github.com/dareen95/shopguard-automation/actions/workflows/playwright.yml/badge.svg)](https://github.com/dareen95/shopguard-automation/actions/workflows/playwright.yml)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33?logo=playwright&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=node.js&logoColor=white)

An end-to-end test automation framework built with **Playwright** and **TypeScript**, covering both **UI** and **API** testing.

It tests a demo e-commerce store and a booking REST API, with a focus on clean structure, stable tests and clear reporting.

> Practice targets: [SauceDemo](https://www.saucedemo.com) (UI) and [Restful-Booker](https://restful-booker.herokuapp.com) (API)

---

## Highlights

- **65 automated tests**: 51 UI + 14 API
- **Page Object Model** with reusable components
- **Custom fixtures** (for example, a ready logged-in session)
- **Data-driven tests** for negative scenarios
- **Full end-to-end purchase journey**, split into readable steps with screenshots
- **API testing**: full CRUD, auth tokens, status codes and schema checks
- **Network mocking**, performance checks and an accessibility audit (axe-core)
- **Cross-browser**: Chromium, Firefox, WebKit, plus mobile emulation
- **Rich reports**: HTML, JUnit and JSON, with screenshots, video and trace on failure
- **CI/CD** with GitHub Actions on every push and pull request, plus a daily schedule

---

## Test Coverage

| Area | Spec file | What is covered |
|---|---|---|
| Login | `login.spec.ts` | Valid login, 8 data-driven negative cases (wrong password, empty fields, locked user, SQL injection, case sensitivity), logout, protected pages, masked password |
| Inventory | `inventory.spec.ts` | Product listing, prices against the catalog, sorting (A-Z, Z-A, price low/high), add/remove, product details, reset app state |
| Cart | `cart.spec.ts` | Items and prices in the cart, remove items, persistence after reload, empty cart, continue shopping |
| Checkout | `checkout.spec.ts` | Required-field validation, subtotal/tax/total calculation, cancel flows, order completion, special characters |
| E2E | `e2e-purchase.spec.ts` | Full journey: login, sort, product details, cart, checkout, logout |
| Known bugs | `special-users.spec.ts` | Detects intentional bugs in the demo app (`problem_user`) and checks `performance_glitch_user` login time |
| Network & performance | `network-and-performance.spec.ts` | Blocking images with route mocking, no 5xx responses, page load time |
| Accessibility | `accessibility.spec.ts` | WCAG 2 A/AA audit with axe-core (report only) |
| API | `booking.spec.ts` | Health check, auth (valid/invalid), create, read, filter, update (PUT/PATCH), delete, 403 without token, 404, invalid payload |

---

## Tech Stack

| Tool | Purpose |
|---|---|
| Playwright Test | Test runner, browser automation, API requests |
| TypeScript | Language |
| @axe-core/playwright | Accessibility checks |
| GitHub Actions | Continuous integration |

---

## Project Structure

```
shopguard-automation/
├── api/
│   └── BookingApi.ts              # API client + schema check
├── fixtures/
│   └── test-fixtures.ts           # Custom fixtures (page objects, loggedInPage)
├── pages/                         # Page Object Model
│   ├── components/Header.ts
│   ├── LoginPage.ts
│   ├── InventoryPage.ts
│   ├── ProductPage.ts
│   ├── CartPage.ts
│   └── CheckoutPage.ts
├── test-data/                     # Users, products, messages, booking builder
├── tests/
│   ├── ui/                        # UI specs
│   └── api/                       # API specs
├── utils/helpers.ts
├── playwright.config.ts
├── .github/workflows/playwright.yml
└── run.bat / run.sh               # One-click launcher menu
```

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org) 18 or newer

### Installation
```bash
git clone https://github.com/dareen95/shopguard-automation.git
cd shopguard-automation
npm install
npx playwright install
```

### One-click run (Windows)
Double-click `run.bat`. A menu opens where you choose what to run. On macOS or Linux, run `bash run.sh`.

---

## Running Tests

| Command | Description |
|---|---|
| `npm test` | UI (Chromium) + API tests |
| `npm run test:headed` | Run with a visible browser |
| `npm run test:ui` | Playwright UI Mode (interactive) |
| `npm run test:smoke` | Smoke tests only |
| `npm run test:regression` | Regression tests |
| `npm run test:api` | API tests only |
| `npm run test:cross-browser` | Chromium + Firefox + WebKit |
| `npm run test:mobile` | Mobile emulation (Pixel 5) |
| `npm run report` | Open the last HTML report |

Run a single file:
```bash
npx playwright test tests/ui/login.spec.ts --headed
```

### Tags
Tests are tagged so you can run any group with `--grep`:

`@smoke` `@regression` `@e2e` `@api` `@performance` `@a11y` `@bug`

```bash
npx playwright test --grep @smoke
```

---

## Reports

Everything is saved in the `reports/` folder:

| Output | Location |
|---|---|
| HTML report (steps, screenshots, attachments) | `reports/html/` |
| JUnit XML (for CI tools) | `reports/junit.xml` |
| JSON results | `reports/results.json` |
| Screenshots, videos and traces of failed tests | `reports/test-results/` |

Open a trace from the HTML report to replay a failed test step by step, including the DOM, network and console.

---

## Design Decisions

- **No hard waits.** Tests rely on Playwright auto-waiting and web-first assertions such as `toHaveText` and `toBeVisible`.
- **Stable locators.** `data-test` attributes (set as `testIdAttribute`) and role-based locators. Products are found by exact name, not by position.
- **Independent tests.** Every UI test gets a fresh browser context, so there is no shared state between tests.
- **Retries as a safety net only.** 1 retry locally and 2 in CI, with trace and video kept on failure so a flaky run can be investigated.
- **Known bugs stay visible.** Tests for intentional demo-app bugs are marked with `test.fail()`, so they show as expected failures instead of being hidden.
- **Serial API flow.** The CRUD tests run in order, because each step uses the booking created before it.

---

## Configuration

The target sites can be changed with environment variables:

```bash
BASE_URL=https://your-app.com API_URL=https://your-api.com npm test
```

---

## Author

**Dareen Mazen**
QA Engineer

[LinkedIn](https://www.linkedin.com/in/dareen-mazen-k-bb1b78223/)· [GitHub](https://github.com/dareen95)
