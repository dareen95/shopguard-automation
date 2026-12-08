import { test, expect } from '../../fixtures/test-fixtures';
import { USERS } from '../../test-data/users';
import { BACKPACK, FLEECE_JACKET } from '../../test-data/products';
import { CUSTOMER } from '../../test-data/messages';

/**
 * Full end-to-end user journey, split into readable steps.
 * Each step shows up separately in the HTML report, with a screenshot attached.
 */
test('TC-E2E-01 full purchase journey: login -> browse -> cart -> checkout -> logout', { tag: ['@smoke', '@e2e'] }, async ({
  page, loginPage, inventoryPage, productPage, header, cartPage, checkoutPage,
}, testInfo) => {
  const snap = async (name: string) =>
    testInfo.attach(name, { body: await page.screenshot(), contentType: 'image/png' });

  await test.step('1. Log in as standard user', async () => {
    await loginPage.open();
    await loginPage.login(USERS.standard.username, USERS.standard.password);
    await inventoryPage.expectLoaded();
    await snap('01-products');
  });

  await test.step('2. Sort products by price (high to low)', async () => {
    await inventoryPage.sortBy('hilo');
    const prices = await inventoryPage.getPrices();
    expect(prices[0]).toBe(Math.max(...prices));
  });

  await test.step('3. Open product details and add it to the cart', async () => {
    await inventoryPage.openProduct(FLEECE_JACKET.name);
    await productPage.expectLoaded(FLEECE_JACKET.name);
    await productPage.addButton.click();
    await header.expectCartCount(1);
    await snap('02-product-details');
    await productPage.goBack();
  });

  await test.step('4. Add a second product from the list', async () => {
    await inventoryPage.addToCart(BACKPACK.name);
    await header.expectCartCount(2);
  });

  await test.step('5. Review the cart', async () => {
    await header.openCart();
    await cartPage.expectLoaded();
    await expect(cartPage.items).toHaveCount(2);
    await snap('03-cart');
  });

  await test.step('6. Fill customer information', async () => {
    await cartPage.checkout();
    await checkoutPage.fillInformation(CUSTOMER);
    await checkoutPage.continue();
    await checkoutPage.expectOnOverview();
  });

  await test.step('7. Verify the order total', async () => {
    const { subtotal, total } = await checkoutPage.getSummary();
    expect(subtotal).toBeCloseTo(BACKPACK.price + FLEECE_JACKET.price, 2);
    expect(total).toBeGreaterThan(subtotal);
    await snap('04-overview');
  });

  await test.step('8. Finish the order', async () => {
    await checkoutPage.finish();
    await checkoutPage.expectOrderComplete();
    await snap('05-complete');
  });

  await test.step('9. Log out', async () => {
    await header.logout();
    await expect(loginPage.loginButton).toBeVisible();
  });
});
