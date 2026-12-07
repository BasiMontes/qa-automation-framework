import { type APIRequestContext, type APIResponse } from '@playwright/test';
import type { TestCustomer } from '../data/users';

export class UsersApi {
  constructor(private readonly request: APIRequestContext) {}

  login(email: string, password: string): Promise<APIResponse> {
    return this.request.post('/users/login', { data: { email, password } });
  }

  register(customer: TestCustomer): Promise<APIResponse> {
    return this.request.post('/users/register', {
      data: {
        first_name: customer.firstName,
        last_name: customer.lastName,
        email: customer.email,
        password: customer.password,
        password_confirmation: customer.password,
        address: {
          street: customer.street,
          city: customer.city,
          state: customer.state,
          country: customer.country,
          postal_code: customer.postalCode,
        },
        phone: customer.phone,
        dob: customer.dateOfBirth,
      },
    });
  }
}
