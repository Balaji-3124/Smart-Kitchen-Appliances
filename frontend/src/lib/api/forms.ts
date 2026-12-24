import { apiRequest } from "./client";
import { endpoints } from "./endpoints";
import type { PaginatedResponse, Review } from "@/types/api";

export const reviewsApi = {
  list: (productId: number) =>
    apiRequest<PaginatedResponse<Review>>(endpoints.reviews.list(productId), {
      revalidate: 300,
    }),
  submit: (body: { product: number; rating: number; title: string; review: string }) =>
    apiRequest<Review>(endpoints.reviews.submit, {
      method: "POST",
      body,
      auth: true,
      cache: "no-store",
    }),
};

export const inquiriesApi = {
  contact: (body: {
    name: string;
    email: string;
    phone?: string;
    subject: string;
    message: string;
  }) =>
    apiRequest<{ id: number }>(endpoints.inquiries.contact, {
      method: "POST",
      body,
      cache: "no-store",
    }),
};

export const newsletterApi = {
  subscribe: (email: string) =>
    apiRequest<{ message: string }>(endpoints.newsletter.subscribe, {
      method: "POST",
      body: { email },
      cache: "no-store",
    }),
};
