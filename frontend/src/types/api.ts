export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface ApiErrorData {
  detail?: string;
  error?: string;
  [key: string]: unknown;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string | null;
  background_color: string;
  display_order: number;
  is_active: boolean;
}

export interface Brand {
  id: number;
  name: string;
  slug: string;
  logo: string | null;
  website_url: string;
  description: string;
  is_active: boolean;
}

export interface ProductImage {
  id: number;
  image: string;
  alt_text: string;
  display_order: number;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  category: number;
  category_name: string;
  category_slug: string;
  brand: number;
  brand_name: string;
  brand_slug: string;
  short_description: string;
  description: string;
  price: string;
  original_price: string | null;
  main_image: string | null;
  gallery: ProductImage[];
  average_rating: string | null;
  review_count: number;
  specifications: Record<string, unknown>;
  pros: string[];
  cons: string[];
  affiliate_url: string;
  is_featured: boolean;
  is_trending: boolean;
  status: string;
  published_at: string;
  seo_title: string;
  seo_description: string;
}

export interface BlogCategory {
  id: number;
  name: string;
  slug: string;
  description: string;
}

export interface BlogPost {
  id: number;
  title: string;
  slug: string;
  category: number;
  category_name: string;
  category_slug: string;
  excerpt: string;
  content: string;
  featured_image: string | null;
  author: string;
  read_time: number;
  is_featured: boolean;
  status: string;
  published_at: string;
  seo_title: string;
  seo_description: string;
}

export interface BuyingGuide {
  id: number;
  title: string;
  slug: string;
  description: string;
  content: string;
  featured_image: string | null;
  status: string;
  published_at: string;
  seo_title: string;
  seo_description: string;
}

export interface StaticPage {
  id: number;
  title: string;
  slug: string;
  content: string;
  status: string;
  seo_title: string;
  seo_description: string;
}

export interface FAQ {
  id: number;
  question: string;
  answer: string;
  category: string;
  display_order: number;
}

export interface Review {
  id: number;
  product: number;
  product_name: string;
  reviewer_name: string;
  reviewer_profile_picture: string | null;
  rating: number;
  title: string;
  review: string;
  created_at: string;
}

export interface Profile {
  profile_picture: string | null;
  phone: string;
  email: string;
  full_name: string;
  created_at: string;
  updated_at: string;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface SiteSettings {
  id: number;
  site_name: string;
  logo: string | null;
  favicon: string | null;
  contact_email: string;
  contact_phone: string;
  address: string;
  facebook_url: string;
  instagram_url: string;
  youtube_url: string;
  linkedin_url: string;
  twitter_url: string;
  copyright_text: string;
  default_seo_title: string;
  default_seo_description: string;
}

export interface KikoResponse {
  reply: string;
  conversation_id: string;
  conversation_token?: string;
}
