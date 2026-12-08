import { type Page, type Locator, expect } from '@playwright/test';

export class ProductPage {
  readonly name: Locator;
  readonly price: Locator;
  readonly description: Locator;
  readonly image: Locator;
  readonly addButton: Locator;
  readonly removeButton: Locator;
  readonly backButton: Locator;

  constructor(private readonly page: Page) {
    this.name = page.getByTestId('inventory-item-name');
    this.price = page.getByTestId('inventory-item-price');
    this.description = page.getByTestId('inventory-item-desc');
    this.image = page.locator('.inventory_details_img');
    this.addButton = page.getByRole('button', { name: 'Add to cart' });
    this.removeButton = page.getByRole('button', { name: 'Remove' });
    this.backButton = page.getByTestId('back-to-products');
  }

  async expectLoaded(productName: string) {
    await expect(this.page).toHaveURL(/inventory-item\.html\?id=\d+/);
    await expect(this.name).toHaveText(productName);
  }

  async goBack() {
    await this.backButton.click();
  }
}
