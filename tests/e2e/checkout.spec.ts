import { test, expect } from '../../fixtures/test';

test('billing address requires a house number before continuing', async ({
  checkoutAtBilling: checkoutPage,
}) => {
  // The profile prefills the address, but this field is not part of it.
  await expect(checkoutPage.houseNumber).toBeVisible();
  await checkoutPage.houseNumber.fill('');
  await expect(checkoutPage.proceedFromBillingAddress).toBeDisabled();

  await checkoutPage.setHouseNumber('42');
  await expect(checkoutPage.proceedFromBillingAddress).toBeEnabled();
});

test('completing the billing address moves checkout to payment', async ({
  checkoutAtBilling: checkoutPage,
}) => {
  await checkoutPage.setHouseNumber('42');
  await expect(checkoutPage.proceedFromBillingAddress).toBeEnabled();
  await checkoutPage.continueToPayment();

  await expect(checkoutPage.houseNumber).toBeHidden();
  await expect(checkoutPage.paymentMethod).toBeVisible();
});

test('payment requires a method before confirming', async ({
  checkoutAtPayment: checkoutPage,
}) => {
  await expect(checkoutPage.finish).toBeDisabled();

  await checkoutPage.selectPaymentMethod('cash-on-delivery');
  await expect(checkoutPage.finish).toBeEnabled();
});

test('completing checkout creates an order', async ({
  checkoutAtPayment: checkoutPage,
}) => {
  await checkoutPage.selectPaymentMethod('cash-on-delivery');
  await checkoutPage.submitPayment();
  await expect(checkoutPage.paymentSuccessMessage).toBeVisible();

  const { invoiceNumber } = await checkoutPage.placeOrder();
  await expect(checkoutPage.orderConfirmation).toContainText(invoiceNumber);
});
