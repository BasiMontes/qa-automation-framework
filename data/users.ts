import { randomUUID } from 'node:crypto';

// Credentials for the seeded customer of the local Toolshop stack. Real
// environments must provide them through environment variables instead of
// falling back to these values.
export const customer = {
  email:
    process.env.TOOLSHOP_CUSTOMER_EMAIL ?? 'customer@practicesoftwaretesting.com',
  password: process.env.TOOLSHOP_CUSTOMER_PASSWORD ?? 'welcome01',
};

export type TestCustomer = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  street: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  phone: string;
  dateOfBirth: string;
};

// Unique per call so parallel tests never share a customer, its cart or its
// invoices. The password satisfies the API rules (mixed case, symbol, length)
// and is random enough to pass the breached-password check.
export function buildCustomer(): TestCustomer {
  const id = randomUUID();

  return {
    firstName: 'QA',
    lastName: 'Tester',
    email: `qa-${id}@example.com`,
    password: `Qa1!${id}`,
    street: 'Test Street 1',
    city: 'Madrid',
    state: 'Madrid',
    country: 'ES',
    postalCode: '28001',
    phone: '600000000',
    dateOfBirth: '1990-01-01',
  };
}
