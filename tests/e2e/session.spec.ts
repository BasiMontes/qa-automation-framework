import { test, expect } from '../../fixtures/test';

test('a freshly registered customer opens their account', async ({ page, session }) => {
  await page.goto('/account');

  await expect(page).toHaveURL(/\/account$/);
  await expect(page.getByTestId('nav-menu')).toContainText(
    `${session.firstName} ${session.lastName}`,
  );
});
