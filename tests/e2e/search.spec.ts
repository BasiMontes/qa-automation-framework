import { test, expect } from '@playwright/test';

test('search shows only products matching the query', async ({ page }) => {
  await page.goto('/');

  await page.getByTestId('search-query').fill('pliers');
  await page.getByTestId('search-submit').click();

  await expect(page.getByTestId('search-caption')).toHaveText('Searched for: pliers');
  await expect(page.getByTestId('product-name')).toHaveText([
    'Combination Pliers',
    'Pliers',
    'Long Nose Pliers',
    'Slip Joint Pliers',
  ]);
});