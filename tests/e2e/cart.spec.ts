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
