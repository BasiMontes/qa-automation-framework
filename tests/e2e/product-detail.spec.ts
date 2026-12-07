import { test, expect } from '../../fixtures/pages';

test('product detail shows the selected product name and price', async ({
  page,
  homePage,
  productDetailPage,
}) => {
  await homePage.goto();
  await homePage.openProduct('Combination Pliers');

  await expect(page).toHaveURL(/\/product\/[A-Z0-9]+$/);
  await expect(productDetailPage.name).toHaveText('Combination Pliers');
  await expect(productDetailPage.price).toHaveText('14.15');
});
