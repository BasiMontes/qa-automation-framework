import { type Locator, type Page } from '@playwright/test';

export class ProductDetailPage {
  readonly name: Locator;
  readonly price: Locator;
  readonly addToCartButton: Locator;

  constructor(private readonly page: Page) {
    this.name = page.getByTestId('product-name');
    this.price = page.getByTestId('unit-price');
    this.addToCartButton = page.getByTestId('add-to-cart');
  }

  async addToCart() {
    // The app fires the add request without awaiting it. Waiting for the
    // response keeps a following navigation from aborting the request and
    // leaving the cart empty.
    const added = this.page.waitForResponse(
      (response) =>
        response.request().method() === 'POST' &&
        /\/carts\/[^/]+$/.test(new URL(response.url()).pathname),
    );

    await this.addToCartButton.click();

    const response = await added;
    if (!response.ok()) {
      throw new Error(`Adding to cart failed with HTTP ${response.status()}`);
    }
  }
}
