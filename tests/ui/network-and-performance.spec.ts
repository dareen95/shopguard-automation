import { test, expect } from '../../fixtures/test-fixtures';
import { USERS } from '../../test-data/users';

test.describe('Network & performance', () => {
  test('TC-NET-01 store still works when images are blocked (network mocking)', { tag: '@regression' }, async ({ page, loginPage, inventoryPage }) => {
    let blocked = 0;
    await page.route(/\.(png|jpe?g|svg|webp)(\?.*)?$/, (route) => {
      blocked++;
      return route.abort();
    });

    await loginPage.open();
    await loginPage.login(USERS.standard.username, USERS.standard.password);
    await inventoryPage.expectLoaded();
    await expect(inventoryPage.items).toHaveCount(6);
    expect(blocked, 'some image requests should have been blocked').toBeGreaterThan(0);
  });

  test('TC-NET-02 no server errors (5xx) from the site while browsing', { tag: '@regression' }, async ({ page, loggedInPage, header, cartPage }) => {
    const serverErrors: string[] = [];
    page.on('response', (res) => {
      if (res.url().includes('saucedemo.com') && res.status() >= 500) {
        serverErrors.push(`${res.status()} ${res.url()}`);
      }
    });

    await loggedInPage.sortBy('lohi');
    await header.openCart();
    await cartPage.expectLoaded();
    expect(serverErrors).toEqual([]);
  });

  test('TC-PERF-01 login page loads within 5 seconds', { tag: '@performance' }, async ({ page }, testInfo) => {
    await page.goto('/');
    const loadMs = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      return nav.domContentLoadedEventEnd - nav.startTime;
    });
    testInfo.annotations.push({ type: 'DOMContentLoaded', description: `${Math.round(loadMs)} ms` });
    expect(loadMs).toBeLessThan(5000);
  });
});
