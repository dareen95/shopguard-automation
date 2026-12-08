import { test, expect } from '../../fixtures/test-fixtures';
import { BACKPACK, BIKE_LIGHT, FLEECE_JACKET } from '../../test-data/products';

test.describe('Cart', () => {
  test('TC-CART-01 added products appear in the cart with correct prices', { tag: ['@smoke', '@regression'] }, async ({ loggedInPage, header, cartPage }) => {
    for (const p of [BACKPACK, BIKE_LIGHT]) await loggedInPage.addToCart(p.name);
    await header.openCart();
    await cartPage.expectLoaded();

    await expect(cartPage.items).toHaveCount(2);
    expect(await cartPage.getNames()).toEqual([BACKPACK.name, BIKE_LIGHT.name]);
    await expect(cartPage.itemPrice(BACKPACK.name)).toHaveText(`$${BACKPACK.price.toFixed(2)}`);
    await expect(cartPage.itemPrice(BIKE_LIGHT.name)).toHaveText(`$${BIKE_LIGHT.price.toFixed(2)}`);
    await expect(cartPage.itemCard(BACKPACK.name).locator('.cart_quantity')).toHaveText('1');
  });

  test('TC-CART-02 remove a product from the cart page', { tag: '@regression' }, async ({ loggedInPage, header, cartPage }) => {
    await loggedInPage.addToCart(BACKPACK.name);
    await loggedInPage.addToCart(FLEECE_JACKET.name);
    await header.openCart();

    await cartPage.remove(BACKPACK.name);
    await expect(cartPage.items).toHaveCount(1);
    expect(await cartPage.getNames()).toEqual([FLEECE_JACKET.name]);
    await header.expectCartCount(1);
  });

  test('TC-CART-03 continue shopping goes back to products', { tag: '@regression' }, async ({ loggedInPage, header, cartPage }) => {
    await header.openCart();
    await cartPage.continueShopping();
    await loggedInPage.expectLoaded();
  });

  test('TC-CART-04 cart content survives a page reload', { tag: '@regression' }, async ({ loggedInPage, header, cartPage, page }) => {
    await loggedInPage.addToCart(BIKE_LIGHT.name);
    await header.openCart();
    await page.reload();
    await cartPage.expectLoaded();
    expect(await cartPage.getNames()).toEqual([BIKE_LIGHT.name]);
    await header.expectCartCount(1);
  });

  test('TC-CART-05 empty cart shows no items', { tag: '@regression' }, async ({ loggedInPage, header, cartPage }) => {
    await header.openCart();
    await cartPage.expectLoaded();
    await expect(cartPage.items).toHaveCount(0);
    await header.expectCartCount(0);
  });

  test('TC-CART-06 cart items stay selected when going back to products', { tag: '@regression' }, async ({ loggedInPage, header, cartPage }) => {
    await loggedInPage.addToCart(BACKPACK.name);
    await header.openCart();
    await cartPage.continueShopping();
    await expect(loggedInPage.itemCard(BACKPACK.name).getByRole('button', { name: 'Remove' })).toBeVisible();
  });
});
