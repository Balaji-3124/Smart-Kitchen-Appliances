import { apiRequest } from "./client";
import { endpoints } from "./endpoints";
import type {
  BlogCategory,
  BlogPost,
  BuyingGuide,
  FAQ,
  PaginatedResponse,
  StaticPage,
} from "@/types/api";

export type ContentQuery = {
  page?: number;
  search?: string;
  ordering?: string;
};

export const blogsApi = {
  list: (query: ContentQuery = {}) =>
    apiRequest<PaginatedResponse<BlogPost>>(endpoints.content.blogs, {
      query,
      revalidate: 300,
    }),
  featured: () =>
    apiRequest<PaginatedResponse<BlogPost>>(endpoints.content.featuredBlogs, {
      revalidate: 300,
    }),
  detail: (slug: string) =>
    apiRequest<BlogPost>(endpoints.content.blog(slug), { revalidate: 300 }),
};

export const guidesApi = {
  list: (query: ContentQuery = {}) =>
    apiRequest<PaginatedResponse<BuyingGuide>>(endpoints.content.guides, {
      query,
      revalidate: 300,
    }),
  detail: (slug: string) =>
    apiRequest<BuyingGuide>(endpoints.content.guide(slug), {
      revalidate: 300,
    }),
};

export const contentApi = {
  categories: () =>
    apiRequest<BlogCategory[]>(endpoints.content.blogCategories, {
      revalidate: 300,
    }),
  page: (slug: string) =>
    apiRequest<StaticPage>(endpoints.content.page(slug), {
      revalidate: 300,
    }),
  faqs: () =>
    apiRequest<PaginatedResponse<FAQ>>(endpoints.content.faqs, {
      revalidate: 300,
    }),
};
