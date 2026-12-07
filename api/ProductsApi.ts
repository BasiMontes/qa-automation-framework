import { type APIRequestContext, type APIResponse } from '@playwright/test';

export type Product = {
  id: string;
  name: string;
  price: number;
};

export type ProductList = {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  data: Product[];
};

export class ProductsApi {
  constructor(private readonly request: APIRequestContext) {}

  search(term: string): Promise<APIResponse> {
    return this.request.get('/products/search', { params: { q: term } });
  }

  getById(id: string): Promise<APIResponse> {
    return this.request.get(`/products/${id}`);
  }
}
