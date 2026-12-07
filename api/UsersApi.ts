import { type APIRequestContext, type APIResponse } from '@playwright/test';

export class UsersApi {
  constructor(private readonly request: APIRequestContext) {}

  login(email: string, password: string): Promise<APIResponse> {
    return this.request.post('/users/login', { data: { email, password } });
  }
}
