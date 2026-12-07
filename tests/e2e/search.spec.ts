import { test, expect } from '../../fixtures/pages';

test('search shows only products matching the query', async ({ homePage }) => {
  await homePage.goto();
  await homePage.searchFor('pliers');

  await expect(homePage.searchCaption).toHaveText('Searched for: pliers');
  await expect(homePage.productNames).toHaveText([
    'Combination Pliers',
    'Pliers',
    'Long Nose Pliers',
    'Slip Joint Pliers',
  ]);
});
