import { test, expect } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';

test('search shows only products matching the query', async ({ page }) => {
  const home = new HomePage(page);

  await home.goto();
  await home.searchFor('pliers');

  await expect(home.searchCaption).toHaveText('Searched for: pliers');
  await expect(home.productNames).toHaveText([
    'Combination Pliers',
    'Pliers',
    'Long Nose Pliers',
    'Slip Joint Pliers',
  ]);
});
