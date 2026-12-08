import { type APIResponse, type Locator, type Page } from '@playwright/test';

export type PaymentMethod =
  | 'bank-transfer'
  | 'cash-on-delivery'
  | 'credit-card'
  | 'buy-now-pay-later'
  | 'gift-card';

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
  readonly paymentSuccessMessage: Locator;

  // Order confirmation
  readonly orderConfirmation: Locator;

  // Navigation between steps
  readonly proceedFromCart: Locator;
  readonly proceedFromSignIn: Locator;
  readonly proceedFromBillingAddress: Locator;
  readonly finish: Locator;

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
    this.paymentSuccessMessage = page.getByTestId('payment-success-message');
    this.orderConfirmation = page.getByText(/Thanks for your order!/);

    this.proceedFromCart = page.getByTestId('proceed-1');
    this.proceedFromSignIn = page.getByTestId('proceed-2');
    this.proceedFromBillingAddress = page.getByTestId('proceed-3');
    this.finish = page.getByTestId('finish');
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

  async setHouseNumber(value: string) {
    // The checkout module prefills the billing form from GET /users/me after
    // it mounts. A late response patches the whole address group and clears a
    // house number typed before it lands, so wait for the prefill first.
    await this.page.waitForFunction(() => {
      const street = document.querySelector<HTMLInputElement>('[data-test="street"]');
      return Boolean(street?.value);
    });

    const lookup = this.page.waitForResponse(
      (response) =>
        response.request().method() === 'GET' &&
        new URL(response.url()).pathname === '/postcode-lookup',
    );

    await this.houseNumber.fill(value);

    const response = await lookup;
    if (!response.ok()) {
      throw new Error(`Postcode lookup failed with HTTP ${response.status()}`);
    }

    // The lookup overwrites street, city and state with its own dataset.
    // Wait for the form to apply the response so the order is submitted with
    // the same address the API will validate.
    const { street, city, state } = (await response.json()) as {
      street: string;
      city: string;
      state: string;
    };
    await this.page.waitForFunction(
      (expected) => {
        const valueOf = (testId: string) =>
          (document.querySelector(`[data-test="${testId}"]`) as HTMLInputElement | null)
            ?.value;
        return (
          valueOf('street') === expected.street &&
          valueOf('city') === expected.city &&
          valueOf('state') === expected.state
        );
      },
      { street, city, state },
    );
  }

  async selectPaymentMethod(method: PaymentMethod) {
    await this.paymentMethod.selectOption(method);
  }

  async submitPayment() {
    await this.finishAndWaitFor('/payment/check');
  }

  async placeOrder(): Promise<{ invoiceNumber: string }> {
    const response = await this.finishAndWaitFor('/invoices');
    const { invoice_number: invoiceNumber } = (await response.json()) as {
      invoice_number: string;
    };
    return { invoiceNumber };
  }

  private async finishAndWaitFor(path: string): Promise<APIResponse> {
    const responsePromise = this.page.waitForResponse(
      (response) =>
        response.request().method() === 'POST' &&
        new URL(response.url()).pathname === path,
    );

    await this.finish.click();

    const response = await responsePromise;
    if (!response.ok()) {
      throw new Error(
        `POST ${path} failed with HTTP ${response.status()}: ${await response.text()}`,
      );
    }
    return response;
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
