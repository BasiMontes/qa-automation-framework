import { test, expect } from '../../fixtures/test';

test('adding a product shows it in the cart with the right price', async ({
  page,
  homePage,
  productDetailPage,
  header,
  cartPage,
  session,
}) => {
  await homePage.goto();
  await expect(header.userMenu).toContainText(
    `${session.firstName} ${session.lastName}`,
  );

  await homePage.openProduct('Combination Pliers');
  await productDetailPage.addToCart();
  await expect(header.cartQuantity).toHaveText('1');

  await header.openCart();

  await expect(page).toHaveURL(/\/checkout$/);
  await expect(cartPage.productTitle).toHaveText('Combination Pliers');
  await expect(cartPage.productQuantity).toHaveValue('1');
  await expect(cartPage.productPrice).toHaveText('$14.15');
  await expect(cartPage.linePrice).toHaveText('$14.15');
  await expect(cartPage.total).toHaveText('$14.15');
});

test('changing the quantity updates the line total and the cart badge', async ({
  homePage,
  productDetailPage,
  header,
  cartPage,
  session: _session,
}) => {
  await homePage.goto();
  await homePage.openProduct('Combination Pliers');
  await productDetailPage.addToCart();
  await header.openCart();

  await expect(cartPage.productQuantity).toHaveValue('1');
  await cartPage.setQuantity('Combination Pliers', 2);

  await expect(cartPage.productQuantity).toHaveValue('2');
  await expect(cartPage.linePrice).toHaveText('$28.30');
  await expect(cartPage.total).toHaveText('$28.30');
  await expect(header.cartQuantity).toHaveText('2');
});

test('removing the only product empties the cart', async ({
  page,
  homePage,
  productDetailPage,
  header,
  cartPage,
  session: _session,
}) => {
  await homePage.goto();
  await homePage.openProduct('Combination Pliers');
  await productDetailPage.addToCart();
  await header.openCart();
  await expect(cartPage.productTitle).toHaveText('Combination Pliers');

  await cartPage.removeProduct('Combination Pliers');

  await expect(page).toHaveURL(/\/checkout$/);
  await expect(cartPage.emptyMessage).toBeVisible();
  await expect(cartPage.productTitle).toHaveCount(0);
  await expect(header.cartLink).toHaveCount(0);
});
