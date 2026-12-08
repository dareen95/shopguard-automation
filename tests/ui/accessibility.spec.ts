import AxeBuilder from '@axe-core/playwright';
import type { Page, TestInfo } from '@playwright/test';
import { test, expect } from '../../fixtures/test-fixtures';

/**
 * Accessibility AUDIT (report only).
 * The demo site has known a11y issues, so these tests do not fail on them.
 * Open the HTML report -> each test has an "axe-results" attachment and a summary annotation.
 */
async function audit(page: Page, testInfo: TestInfo) {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();

  const summary = results.violations.map((v) => `[${v.impact}] ${v.id} (${v.nodes.length} elements)`);
  testInfo.annotations.push({
    type: 'Accessibility violations',
    description: summary.length ? summary.join(' | ') : 'None found',
  });
  await testInfo.attach('axe-results', {
    body: JSON.stringify(results.violations, null, 2),
    contentType: 'application/json',
  });

  expect(results.passes.length, 'axe should have run checks').toBeGreaterThan(0);
}

test.describe('Accessibility audit', () => {
  test('TC-A11Y-01 audit: login page', { tag: '@a11y' }, async ({ page, loginPage }, testInfo) => {
    await loginPage.open();
    await audit(page, testInfo);
  });

  test('TC-A11Y-02 audit: products page', { tag: '@a11y' }, async ({ page, loggedInPage }, testInfo) => {
    await loggedInPage.expectLoaded();
    await audit(page, testInfo);
  });
});
