import { test, expect } from '../../fixtures/test';

test('the header cart link opens the checkout', async ({
  page,
  homePage,
  productDetailPage,
  header,
  session: _session,
}) => {
  await homePage.goto();
  await homePage.openProduct('Combination Pliers');
  await productDetailPage.addToCart();
  await expect(header.cartQuantity).toHaveText('1');

  await header.openCart();

  await expect(page).toHaveURL(/\/checkout$/);
});

test('adding a product shows it in the cart with the right price', async ({
  homePage,
  productDetailPage,
  header,
  checkoutPage,
  session,
}) => {
  await homePage.goto();
  await expect(header.userMenu).toContainText(
    `${session.firstName} ${session.lastName}`,
  );

  await homePage.openProduct('Combination Pliers');
  await productDetailPage.addToCart();
  await expect(header.cartQuantity).toHaveText('1');

  await checkoutPage.goto();

  await expect(checkoutPage.productTitle).toHaveText('Combination Pliers');
  await expect(checkoutPage.productQuantity).toHaveValue('1');
  await expect(checkoutPage.productPrice).toHaveText('$14.15');
  await expect(checkoutPage.linePrice).toHaveText('$14.15');
  await expect(checkoutPage.total).toHaveText('$14.15');
});

test('changing the quantity updates the line total and the cart badge', async ({
  homePage,
  productDetailPage,
  header,
  checkoutPage,
  session: _session,
}) => {
  await homePage.goto();
  await homePage.openProduct('Combination Pliers');
  await productDetailPage.addToCart();
  await checkoutPage.goto();

  await expect(checkoutPage.productQuantity).toHaveValue('1');
  await checkoutPage.setQuantity('Combination Pliers', 2);

  await expect(checkoutPage.productQuantity).toHaveValue('2');
  await expect(checkoutPage.linePrice).toHaveText('$28.30');
  await expect(checkoutPage.total).toHaveText('$28.30');
  await expect(header.cartQuantity).toHaveText('2');
});

test('removing the only product empties the cart', async ({
  homePage,
  productDetailPage,
  header,
  checkoutPage,
  session: _session,
}) => {
  await homePage.goto();
  await homePage.openProduct('Combination Pliers');
  await productDetailPage.addToCart();
  await checkoutPage.goto();
  await expect(checkoutPage.productTitle).toHaveText('Combination Pliers');

  await checkoutPage.removeProduct('Combination Pliers');

  await expect(checkoutPage.emptyMessage).toBeVisible();
  await expect(checkoutPage.productTitle).toHaveCount(0);
  await expect(header.cartLink).toHaveCount(0);
});
