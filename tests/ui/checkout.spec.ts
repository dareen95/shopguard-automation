import { test, expect } from '../../fixtures/test-fixtures';
import { BACKPACK, BIKE_LIGHT, TAX_RATE, type Product } from '../../test-data/products';
import { CUSTOMER, ERRORS } from '../../test-data/messages';
import { round2 } from '../../utils/helpers';

test.describe('Checkout', () => {
  /** Adds products, opens the cart and clicks Checkout */
  async function startCheckout(
    { loggedInPage, header, cartPage }: { loggedInPage: any; header: any; cartPage: any },
    products: Product[],
  ) {
    for (const p of products) await loggedInPage.addToCart(p.name);
    await header.openCart();
    await cartPage.checkout();
  }

  const requiredFields = [
    { title: 'first name missing', info: { ...CUSTOMER, firstName: '' }, error: ERRORS.checkout.firstNameRequired },
    { title: 'last name missing', info: { ...CUSTOMER, lastName: '' }, error: ERRORS.checkout.lastNameRequired },
    { title: 'postal code missing', info: { ...CUSTOMER, postalCode: '' }, error: ERRORS.checkout.postalCodeRequired },
    { title: 'all fields missing', info: { firstName: '', lastName: '', postalCode: '' }, error: ERRORS.checkout.firstNameRequired },
  ];

  for (const data of requiredFields) {
    test(`TC-CHK-VAL validation: ${data.title}`, { tag: '@regression' }, async ({ loggedInPage, header, cartPage, checkoutPage }) => {
      await startCheckout({ loggedInPage, header, cartPage }, [BACKPACK]);
      await checkoutPage.fillInformation(data.info);
      await checkoutPage.continue();
      await expect(checkoutPage.error).toHaveText(data.error);
    });
  }

  test('TC-CHK-01 order totals and tax are calculated correctly', { tag: ['@smoke', '@regression'] }, async ({ loggedInPage, header, cartPage, checkoutPage }) => {
    const products = [BACKPACK, BIKE_LIGHT];
    await startCheckout({ loggedInPage, header, cartPage }, products);
    await checkoutPage.fillInformation(CUSTOMER);
    await checkoutPage.continue();
    await checkoutPage.expectOnOverview();

    await expect(checkoutPage.overviewItems).toHaveCount(products.length);

    const expectedSubtotal = round2(products.reduce((sum, p) => sum + p.price, 0));
    const expectedTax = round2(expectedSubtotal * TAX_RATE);
    const expectedTotal = round2(expectedSubtotal + expectedTax);

    const summary = await checkoutPage.getSummary();
    expect(summary.subtotal).toBeCloseTo(expectedSubtotal, 2);
    expect(summary.tax).toBeCloseTo(expectedTax, 2);
    expect(summary.total).toBeCloseTo(expectedTotal, 2);
  });

  test('TC-CHK-02 complete an order successfully', { tag: ['@smoke', '@regression'] }, async ({ loggedInPage, header, cartPage, checkoutPage }) => {
    await startCheckout({ loggedInPage, header, cartPage }, [BACKPACK]);
    await checkoutPage.fillInformation(CUSTOMER);
    await checkoutPage.continue();
    await checkoutPage.finish();
    await checkoutPage.expectOrderComplete();
    await header.expectCartCount(0);

    await checkoutPage.backHomeButton.click();
    await loggedInPage.expectLoaded();
  });

  test('TC-CHK-03 cancel on information step returns to cart', { tag: '@regression' }, async ({ loggedInPage, header, cartPage, checkoutPage }) => {
    await startCheckout({ loggedInPage, header, cartPage }, [BACKPACK]);
    await checkoutPage.cancelButton.click();
    await cartPage.expectLoaded();
    await expect(cartPage.items).toHaveCount(1);
  });

  test('TC-CHK-04 cancel on overview step returns to products and keeps cart', { tag: '@regression' }, async ({ loggedInPage, header, cartPage, checkoutPage }) => {
    await startCheckout({ loggedInPage, header, cartPage }, [BACKPACK]);
    await checkoutPage.fillInformation(CUSTOMER);
    await checkoutPage.continue();
    await checkoutPage.cancelButton.click();
    await loggedInPage.expectLoaded();
    await header.expectCartCount(1);
  });

  test('TC-CHK-05 special characters are accepted in customer info', { tag: '@regression' }, async ({ loggedInPage, header, cartPage, checkoutPage }) => {
    await startCheckout({ loggedInPage, header, cartPage }, [BIKE_LIGHT]);
    await checkoutPage.fillInformation({ firstName: "O'Brien-José", lastName: 'Al-Ahmad', postalCode: 'A1B-2C3' });
    await checkoutPage.continue();
    await checkoutPage.expectOnOverview();
  });
});
