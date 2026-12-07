import { type Locator, type Page } from '@playwright/test';

export class HomePage {
  readonly searchQuery: Locator;
  readonly searchSubmit: Locator;
  readonly searchCaption: Locator;
  readonly productNames: Locator;

  constructor(private readonly page: Page) {
    this.searchQuery = page.getByTestId('search-query');
    this.searchSubmit = page.getByTestId('search-submit');
    this.searchCaption = page.getByTestId('search-caption');
    this.productNames = page.getByTestId('product-name');
  }

  async goto() {
    await this.page.goto('/');
  }

  async searchFor(term: string) {
    await this.searchQuery.fill(term);
    await this.searchSubmit.click();
  }

  async openProduct(name: string) {
    await this.productNames.filter({ hasText: name }).click();
  }
}
