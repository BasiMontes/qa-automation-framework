import { test, expect } from '../../fixtures/test';
import type { ProductList } from '../../api/ProductsApi';

test('product search returns the matching catalog entries', async ({ productsApi }) => {
  const response = await productsApi.search('pliers');

  expect(response.status()).toBe(200);

  const body = (await response.json()) as ProductList;
  expect(body.total).toBe(4);
  expect(body.data.map((product) => product.name)).toEqual([
    'Combination Pliers',
    'Pliers',
    'Long Nose Pliers',
    'Slip Joint Pliers',
  ]);
});

test('unknown product id returns 404', async ({ productsApi }) => {
  const response = await productsApi.getById('does-not-exist');

  expect(response.status()).toBe(404);
  expect(await response.json()).toEqual({ message: 'Requested item not found' });
});
