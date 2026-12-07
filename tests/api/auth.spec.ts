import { test, expect } from '../../fixtures/test';
import { customer } from '../../data/users';

test('valid credentials return an access token', async ({ usersApi }) => {
  const response = await usersApi.login(customer.email, customer.password);

  expect(response.status()).toBe(200);

  const body = await response.json();
  expect(body.access_token).toEqual(expect.any(String));
});

test('invalid credentials are rejected', async ({ usersApi }) => {
  const response = await usersApi.login(customer.email, 'wrong-password');

  expect(response.status()).toBe(401);
  expect(await response.json()).toEqual({ error: 'Unauthorized' });
});
