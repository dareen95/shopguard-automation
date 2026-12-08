import { test, expect } from '../../fixtures/test-fixtures';
import { PRODUCTS, BACKPACK, BIKE_LIGHT } from '../../test-data/products';
import { sortedAsc } from '../../utils/helpers';

test.describe('Inventory / Products', () => {
  test('TC-INV-01 shows all 6 products', { tag: ['@smoke', '@regression'] }, async ({ loggedInPage }) => {
    await expect(loggedInPage.items).toHaveCount(PRODUCTS.length);
    expect(await loggedInPage.getNames()).toEqual(expect.arrayContaining(PRODUCTS.map((p) => p.name)));
  });

  test('TC-INV-02 every product card has name, description, price, image and button', { tag: '@regression' }, async ({ loggedInPage }) => {
    const count = await loggedInPage.items.count();
    for (let i = 0; i < count; i++) {
      const card = loggedInPage.items.nth(i);
      await expect(card.getByTestId('inventory-item-name')).not.toBeEmpty();
      await expect(card.getByTestId('inventory-item-desc')).not.toBeEmpty();
      await expect(card.getByTestId('inventory-item-price')).toHaveText(/^\$\d+\.\d{2}$/);
      await expect(card.locator('img')).toBeVisible();
      await expect(card.getByRole('button', { name: 'Add to cart' })).toBeVisible();
    }
  });

  test('TC-INV-03 prices match the product catalog', { tag: '@regression' }, async ({ loggedInPage }) => {
    for (const product of PRODUCTS) {
      await expect(loggedInPage.itemPrice(product.name)).toHaveText(`$${product.price.toFixed(2)}`);
    }
  });

  test.describe('Sorting', () => {
    test('TC-INV-04 sort by name A to Z', { tag: '@regression' }, async ({ loggedInPage }) => {
      await loggedInPage.sortBy('az');
      const names = await loggedInPage.getNames();
      expect(names).toEqual(sortedAsc(names, (a, b) => a.localeCompare(b)));
    });

    test('TC-INV-05 sort by name Z to A', { tag: '@regression' }, async ({ loggedInPage }) => {
      await loggedInPage.sortBy('za');
      const names = await loggedInPage.getNames();
      expect(names).toEqual(sortedAsc(names, (a, b) => b.localeCompare(a)));
    });

    test('TC-INV-06 sort by price low to high', { tag: '@regression' }, async ({ loggedInPage }) => {
      await loggedInPage.sortBy('lohi');
      const prices = await loggedInPage.getPrices();
      expect(prices).toEqual(sortedAsc(prices, (a, b) => a - b));
    });

    test('TC-INV-07 sort by price high to low', { tag: '@regression' }, async ({ loggedInPage }) => {
      await loggedInPage.sortBy('hilo');
      const prices = await loggedInPage.getPrices();
      expect(prices).toEqual(sortedAsc(prices, (a, b) => b - a));
    });
  });

  test('TC-INV-08 add and remove a product updates the cart badge', { tag: ['@smoke', '@regression'] }, async ({ loggedInPage, header }) => {
    await header.expectCartCount(0);
    await loggedInPage.addToCart(BACKPACK.name);
    await header.expectCartCount(1);
    await expect(loggedInPage.itemCard(BACKPACK.name).getByRole('button', { name: 'Remove' })).toBeVisible();

    await loggedInPage.addToCart(BIKE_LIGHT.name);
    await header.expectCartCount(2);

    await loggedInPage.removeFromCart(BACKPACK.name);
    await header.expectCartCount(1);
  });

  test('TC-INV-09 add all products to the cart', { tag: '@regression' }, async ({ loggedInPage, header }) => {
    const added = await loggedInPage.addAllToCart();
    expect(added).toBe(PRODUCTS.length);
    await header.expectCartCount(PRODUCTS.length);
  });

  test('TC-INV-10 product details page matches the listing', { tag: '@regression' }, async ({ loggedInPage, productPage, header }) => {
    await loggedInPage.openProduct(BACKPACK.name);
    await productPage.expectLoaded(BACKPACK.name);
    await expect(productPage.price).toHaveText(`$${BACKPACK.price.toFixed(2)}`);
    await expect(productPage.description).not.toBeEmpty();
    await expect(productPage.image).toBeVisible();

    await productPage.addButton.click();
    await header.expectCartCount(1);
    await expect(productPage.removeButton).toBeVisible();

    await productPage.goBack();
    await loggedInPage.expectLoaded();
  });

  test('TC-INV-11 reset app state empties the cart', { tag: '@regression' }, async ({ loggedInPage, header }) => {
    await loggedInPage.addToCart(BACKPACK.name);
    await loggedInPage.addToCart(BIKE_LIGHT.name);
    await header.expectCartCount(2);
    await header.resetAppState();
    await header.expectCartCount(0);
  });
});
