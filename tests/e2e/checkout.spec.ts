import { test, expect } from '../../fixtures/test';

test('billing address requires a house number before continuing', async ({
  homePage,
  productDetailPage,
  checkoutPage,
  session: _session,
}) => {
  await homePage.goto();
  await homePage.openProduct('Combination Pliers');
  await productDetailPage.addToCart();
  await checkoutPage.goto();

  await checkoutPage.continueFromCart();
  await expect(checkoutPage.proceedFromSignIn).toBeVisible();
  await checkoutPage.continueFromSignIn();

  // The profile prefills the address, but this field is not part of it.
  await expect(checkoutPage.houseNumber).toBeVisible();
  await checkoutPage.houseNumber.fill('');
  await expect(checkoutPage.proceedFromBillingAddress).toBeDisabled();

  await checkoutPage.houseNumber.fill('42');
  await expect(checkoutPage.proceedFromBillingAddress).toBeEnabled();
});

test('completing the billing address moves checkout to payment', async ({
  homePage,
  productDetailPage,
  checkoutPage,
  session: _session,
}) => {
  await homePage.goto();
  await homePage.openProduct('Combination Pliers');
  await productDetailPage.addToCart();
  await checkoutPage.goto();

  await checkoutPage.continueFromCart();
  await checkoutPage.continueFromSignIn();

  await checkoutPage.houseNumber.fill('42');
  await expect(checkoutPage.proceedFromBillingAddress).toBeEnabled();
  await checkoutPage.continueToPayment();

  await expect(checkoutPage.houseNumber).toBeHidden();
  await expect(checkoutPage.paymentMethod).toBeVisible();
});
