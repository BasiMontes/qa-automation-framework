import { test, expect } from '../../fixtures/test';
import { buildCustomer, customer } from '../../data/users';

test('valid credentials return an access token', async ({ usersApi }) => {
  const response = await usersApi.login(customer.email, customer.password);

  expect(response.status()).toBe(200);

  const body = await response.json();
  expect(body.access_token).toEqual(expect.any(String));
});

test('a new customer can register and then log in', async ({ usersApi }) => {
  const newCustomer = buildCustomer();

  const registration = await usersApi.register(newCustomer);
  expect(registration.status()).toBe(201);
  expect(await registration.json()).toMatchObject({ email: newCustomer.email });

  const login = await usersApi.login(newCustomer.email, newCustomer.password);
  expect(login.status()).toBe(200);
  expect((await login.json()).access_token).toEqual(expect.any(String));
});

test('invalid credentials are rejected', async ({ usersApi }) => {
  const response = await usersApi.login(customer.email, 'wrong-password');

  expect(response.status()).toBe(401);
  expect(await response.json()).toEqual({ error: 'Unauthorized' });
});
