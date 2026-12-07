import { type Locator, type Page } from '@playwright/test';

// Checkout is a single route with four wizard steps: cart, sign in, billing
// address and payment. One page object models the route and will expose each
// step, instead of several page objects sharing the same URL.
export class CheckoutPage {
  readonly productTitle: Locator;
  readonly productQuantity: Locator;
  readonly productPrice: Locator;
  readonly linePrice: Locator;
  readonly total: Locator;
  readonly emptyMessage: Locator;

  constructor(private readonly page: Page) {
    this.productTitle = page.getByTestId('product-title');
    this.productQuantity = page.getByTestId('product-quantity');
    this.productPrice = page.getByTestId('product-price');
    this.linePrice = page.getByTestId('line-price');
    this.total = page.getByTestId('cart-total');
    this.emptyMessage = page.getByText('The cart is empty. Nothing to display.');
  }

  async setQuantity(productName: string, quantity: number) {
    const input = this.row(productName).getByTestId('product-quantity');
    await input.fill(String(quantity));
    await input.press('Enter');
  }

  async removeProduct(productName: string) {
    // The app exposes no data-test for this control, so scope it to the row.
    await this.row(productName).locator('a.btn-danger').click();
  }

  private row(productName: string): Locator {
    return this.page
      .locator('tr', { has: this.page.getByTestId('product-title') })
      .filter({ hasText: productName });
  }
}
