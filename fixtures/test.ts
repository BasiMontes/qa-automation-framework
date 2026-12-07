import { test as base, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { ProductDetailPage } from '../pages/ProductDetailPage';
import { ProductsApi } from '../api/ProductsApi';
import { UsersApi } from '../api/UsersApi';
import { LoginPage } from '../pages/LoginPage';

type Fixtures = {
  homePage: HomePage;
  productDetailPage: ProductDetailPage;
  loginPage: LoginPage;
  productsApi: ProductsApi;
  usersApi: UsersApi;
};

export const test = base.extend<Fixtures>({
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  productDetailPage: async ({ page }, use) => {
    await use(new ProductDetailPage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  productsApi: async ({ request }, use) => {
    await use(new ProductsApi(request));
  },
  usersApi: async ({ request }, use) => {
    await use(new UsersApi(request));
  },
});

export { expect };
