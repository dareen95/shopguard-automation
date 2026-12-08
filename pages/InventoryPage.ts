import { type Page, type Locator, expect } from '@playwright/test';
import { parsePrice } from '../utils/helpers';

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

export class InventoryPage {
  readonly title: Locator;
  readonly items: Locator;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly sortSelect: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId('title');
    this.items = page.locator('.inventory_item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.sortSelect = page.getByTestId('product-sort-container');
  }

  async open() {
    await this.page.goto('/inventory.html');
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(/inventory\.html/);
    await expect(this.title).toHaveText('Products');
  }

  /** The product card that contains the exact product name */
  itemCard(name: string): Locator {
    return this.items.filter({ has: this.page.getByText(name, { exact: true }) });
  }

  itemPrice(name: string): Locator {
    return this.itemCard(name).getByTestId('inventory-item-price');
  }

  async addToCart(name: string) {
    await this.itemCard(name).getByRole('button', { name: 'Add to cart' }).click();
  }

  async removeFromCart(name: string) {
    await this.itemCard(name).getByRole('button', { name: 'Remove' }).click();
  }

  async addAllToCart(): Promise<number> {
    const addButtons = this.page.getByRole('button', { name: 'Add to cart' });
    const count = await addButtons.count();
    for (let i = 0; i < count; i++) {
      // after a click the button turns into "Remove", so .first() always points to the next one
      await addButtons.first().click();
    }
    return count;
  }

  async openProduct(name: string) {
    await this.itemCard(name).getByTestId('inventory-item-name').click();
  }

  async sortBy(option: SortOption) {
    await this.sortSelect.selectOption(option);
  }

  async getNames(): Promise<string[]> {
    return (await this.itemNames.allTextContents()).map((t) => t.trim());
  }

  async getPrices(): Promise<number[]> {
    return (await this.itemPrices.allTextContents()).map(parsePrice);
  }

  async getImageSources(): Promise<string[]> {
    return this.items.locator('img').evaluateAll((imgs) =>
      imgs.map((img) => (img as HTMLImageElement).getAttribute('src') ?? ''),
    );
  }
}
