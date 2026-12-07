import { type Locator, type Page } from '@playwright/test';

export class Header {
  readonly cartLink: Locator;
  readonly cartQuantity: Locator;
  readonly userMenu: Locator;

  constructor(page: Page) {
    this.cartLink = page.getByTestId('nav-cart');
    this.cartQuantity = page.getByTestId('cart-quantity');
    this.userMenu = page.getByTestId('nav-menu');
  }

  async openCart() {
    await this.cartLink.click();
  }
}
