import { type Locator, type Page } from '@playwright/test';

export class CartPage {
  readonly productTitle: Locator;
  readonly productQuantity: Locator;
  readonly productPrice: Locator;
  readonly linePrice: Locator;
  readonly total: Locator;
  readonly proceedToCheckout: Locator;

  constructor(private readonly page: Page) {
    this.productTitle = page.getByTestId('product-title');
    this.productQuantity = page.getByTestId('product-quantity');
    this.productPrice = page.getByTestId('product-price');
    this.linePrice = page.getByTestId('line-price');
    this.total = page.getByTestId('cart-total');
    this.proceedToCheckout = page.getByTestId('proceed-1');
  }

  async goto() {
    await this.page.goto('/checkout');
  }
}
