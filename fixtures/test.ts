import {
  request as apiRequestFactory,
  test as base,
  expect,
  type APIRequestContext,
} from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { ProductDetailPage } from '../pages/ProductDetailPage';
import { ProductsApi } from '../api/ProductsApi';
import { UsersApi } from '../api/UsersApi';
import { LoginPage } from '../pages/LoginPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { Header } from '../components/Header';
import { buildCustomer, type TestCustomer } from '../data/users';
import { apiBaseURL } from '../config/environment';

type Fixtures = {
  apiRequest: APIRequestContext;
  homePage: HomePage;
  productDetailPage: ProductDetailPage;
  loginPage: LoginPage;
  checkoutPage: CheckoutPage;
  header: Header;
  productsApi: ProductsApi;
  usersApi: UsersApi;
  session: TestCustomer;
};

export const test = base.extend<Fixtures>({
  // The project baseURL points at the UI in the chromium project, so API
  // clients get their own context with the API baseURL.
  apiRequest: async ({}, use) => {
    const context = await apiRequestFactory.newContext({ baseURL: apiBaseURL });
    await use(context);
    await context.dispose();
  },
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  productDetailPage: async ({ page }, use) => {
    await use(new ProductDetailPage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },
  header: async ({ page }, use) => {
    await use(new Header(page));
  },
  productsApi: async ({ apiRequest }, use) => {
    await use(new ProductsApi(apiRequest));
  },
  usersApi: async ({ apiRequest }, use) => {
    await use(new UsersApi(apiRequest));
  },
  session: async ({ page, usersApi }, use) => {
    const customer = buildCustomer();

    const registration = await usersApi.register(customer);
    if (registration.status() !== 201) {
      throw new Error(
        `Could not register test customer: ${registration.status()} ${await registration.text()}`,
      );
    }

    const login = await usersApi.login(customer.email, customer.password);
    if (!login.ok()) {
      throw new Error(
        `Could not log in test customer: ${login.status()} ${await login.text()}`,
      );
    }

    const { access_token: token } = (await login.json()) as { access_token: string };

    // The app reads its token from this key. Kept in one place: if the key
    // changes, only this fixture has to change.
    await page.addInitScript((value) => {
      try {
        window.localStorage.setItem('auth-token', value);
      } catch {
        // Opaque origins such as about:blank have no localStorage.
      }
    }, token);

    await use(customer);
  },
});

export { expect };
