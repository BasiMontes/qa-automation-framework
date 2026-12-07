import { test, expect } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';
import { ProductDetailPage } from '../../pages/ProductDetailPage';

test('product detail shows the selected product name and price', async ({ page }) => {
  const home = new HomePage(page);
  const detail = new ProductDetailPage(page);

  await home.goto();
  await home.openProduct('Combination Pliers');

  await expect(page).toHaveURL(/\/product\/[A-Z0-9]+$/);
  await expect(detail.name).toHaveText('Combination Pliers');
  await expect(detail.price).toHaveText('14.15');
});
