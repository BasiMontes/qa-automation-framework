import { type Locator, type Page } from '@playwright/test';

// Checkout is a single route with four wizard steps: cart, sign in, billing
// address and payment. One page object models the route and will expose each
// step, instead of several page objects sharing the same URL.
export class CheckoutPage {
  // Cart step
  readonly productTitle: Locator;
  readonly productQuantity: Locator;
  readonly productPrice: Locator;
  readonly linePrice: Locator;
  readonly total: Locator;
  readonly emptyMessage: Locator;

  // Billing address step
  readonly country: Locator;
  readonly postalCode: Locator;
  readonly houseNumber: Locator;
  readonly street: Locator;
  readonly city: Locator;
  readonly state: Locator;

  // Payment step
  readonly paymentMethod: Locator;

  // Navigation between steps
  readonly proceedFromCart: Locator;
  readonly proceedFromSignIn: Locator;
  readonly proceedFromBillingAddress: Locator;

  constructor(private readonly page: Page) {
    this.productTitle = page.getByTestId('product-title');
    this.productQuantity = page.getByTestId('product-quantity');
    this.productPrice = page.getByTestId('product-price');
    this.linePrice = page.getByTestId('line-price');
    this.total = page.getByTestId('cart-total');
    this.emptyMessage = page.getByText('The cart is empty. Nothing to display.');

    this.country = page.getByTestId('country');
    this.postalCode = page.getByTestId('postal_code');
    this.houseNumber = page.getByTestId('house_number');
    this.street = page.getByTestId('street');
    this.city = page.getByTestId('city');
    this.state = page.getByTestId('state');

    this.paymentMethod = page.getByTestId('payment-method');

    this.proceedFromCart = page.getByTestId('proceed-1');
    this.proceedFromSignIn = page.getByTestId('proceed-2');
    this.proceedFromBillingAddress = page.getByTestId('proceed-3');
  }

  async goto() {
    // Full navigation. The app's cart template reads cart.cart_items before
    // the cart request resolves, so client-side entry can leave the step blank
    // (see README: known constraints). A document load lets it recover.
    await this.page.goto('/checkout');
  }

  async continueFromCart() {
    await this.proceedFromCart.click();
  }

  async continueFromSignIn() {
    await this.proceedFromSignIn.click();
  }

  async continueToPayment() {
    await this.proceedFromBillingAddress.click();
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
