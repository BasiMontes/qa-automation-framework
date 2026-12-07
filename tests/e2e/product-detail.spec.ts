import { test, expect } from '@playwright/test';

test('product detail shows the selected product name and price', async ({ page }) => {
  await page.goto('/');

  await page
    .getByTestId('product-name')
    .filter({ hasText: 'Combination Pliers' })
    .click();

  await expect(page).toHaveURL(/\/product\/[A-Z0-9]+$/);
  await expect(page.getByTestId('product-name')).toHaveText('Combination Pliers');
  await expect(page.getByTestId('unit-price')).toHaveText('14.15');
});
