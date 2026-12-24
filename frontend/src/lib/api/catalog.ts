import { apiRequest } from "./client";
import { endpoints } from "./endpoints";
import type {
  Brand,
  Category,
  PaginatedResponse,
  Product,
} from "@/types/api";

export type ProductQuery = {
  page?: number;
  search?: string;
  category?: string;
  brand?: string;
  price_min?: number;
  price_max?: number;
  ordering?: string;
};

function productQuery(query: ProductQuery) {
  return {
    page: query.page,
    search: query.search,
    "category__slug": query.category,
    "brand__slug": query.brand,
    "price__gte": query.price_min,
    "price__lte": query.price_max,
    ordering: query.ordering,
  };
}

export const productsApi = {
  list: (query: ProductQuery = {}) =>
    apiRequest<PaginatedResponse<Product>>(endpoints.catalog.products, {
      query: productQuery(query),
      revalidate: 300,
    }),
  trending: () =>
    apiRequest<PaginatedResponse<Product>>(endpoints.catalog.trending, {
      revalidate: 300,
    }),
  featured: () =>
    apiRequest<PaginatedResponse<Product>>(endpoints.catalog.featured, {
      revalidate: 300,
    }),
  detail: (slug: string) =>
    apiRequest<Product>(endpoints.catalog.product(slug), { revalidate: 300 }),
};

export const categoriesApi = {
  list: async (): Promise<Category[]> => {
    const data = await apiRequest<
      PaginatedResponse<Category> | Category[]
    >(endpoints.catalog.categories, { revalidate: 300 });

    return Array.isArray(data) ? data : data.results;
  },
};

export const brandsApi = {
  list: async (): Promise<Brand[]> => {
    const data = await apiRequest<
      PaginatedResponse<Brand> | Brand[]
    >(endpoints.catalog.brands, { revalidate: 300 });

    return Array.isArray(data) ? data : data.results;
  },
};