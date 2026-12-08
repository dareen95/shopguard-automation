import { test, expect } from '../../fixtures/test-fixtures';
import { USERS } from '../../test-data/users';

/**
 * SauceDemo ships special users that contain intentional bugs.
 * These tests show how automation catches them.
 */
test.describe('Special users (known bugs)', () => {
  test('TC-SPEC-01 performance_glitch_user logs in within an acceptable time', { tag: '@performance' }, async ({ loginPage, inventoryPage }, testInfo) => {
    await loginPage.open();
    const start = Date.now();
    await loginPage.login(USERS.performance.username, USERS.performance.password);
    await inventoryPage.expectLoaded();
    const seconds = (Date.now() - start) / 1000;

    testInfo.annotations.push({ type: 'Login time', description: `${seconds.toFixed(2)} s` });
    expect(seconds, 'login should finish in under 10 seconds').toBeLessThan(10);
  });

  test('TC-SPEC-02 problem_user: product images should be unique (BUG expected)', { tag: '@bug' }, async ({ loginPage, inventoryPage }) => {
    test.fail(true, 'Known bug: problem_user sees the same image for every product');
    await loginPage.open();
    await loginPage.login(USERS.problem.username, USERS.problem.password);
    await inventoryPage.expectLoaded();

    const sources = await inventoryPage.getImageSources();
    expect(new Set(sources).size).toBe(sources.length);
  });

  test('TC-SPEC-03 problem_user: sorting Z to A should work (BUG expected)', { tag: '@bug' }, async ({ loginPage, inventoryPage }) => {
    test.fail(true, 'Known bug: sorting does not work for problem_user');
    await loginPage.open();
    await loginPage.login(USERS.problem.username, USERS.problem.password);
    await inventoryPage.expectLoaded();

    await inventoryPage.sortBy('za');
    const names = await inventoryPage.getNames();
    expect(names).toEqual([...names].sort((a, b) => b.localeCompare(a)));
  });
});
