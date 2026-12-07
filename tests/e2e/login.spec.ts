import { test, expect } from '../../fixtures/test';
import { customer } from '../../data/users';

test('valid credentials sign the user in', async ({ page, loginPage }) => {
  test.skip(
    !!process.env.CI,
    'Cloudflare challenges authenticated routes from GitHub Actions IPs',
  );

  await loginPage.goto();
  await loginPage.login(customer.email, customer.password);

  await expect(page).toHaveURL(/\/account$/);
  await expect(page.getByTestId('nav-menu')).toContainText('Jane Doe');
});

test('invalid credentials show an error and stay on the login page', async ({
  page,
  loginPage,
}) => {
  await loginPage.goto();
  await loginPage.login(customer.email, 'wrong-password');

  await expect(loginPage.error).toHaveText('Invalid email or password');
  await expect(page).toHaveURL(/\/auth\/login$/);
});
