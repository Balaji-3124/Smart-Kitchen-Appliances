export const endpoints = {
  catalog: {
    categories: "categories/",
    brands: "brands/",
    products: "products/",
    trending: "products/trending/",
    featured: "products/featured/",
    product: (slug: string) => `products/${encodeURIComponent(slug)}/`,
  },
  content: {
    blogCategories: "blog-categories/",
    blogs: "blogs/",
    featuredBlogs: "blogs/featured/",
    blog: (slug: string) => `blogs/${encodeURIComponent(slug)}/`,
    guides: "buying-guides/",
    guide: (slug: string) => `buying-guides/${encodeURIComponent(slug)}/`,
    page: (slug: string) => `pages/${encodeURIComponent(slug)}/`,
    faqs: "faqs/",
  },
  accounts: {
    register: "accounts/register/",
    verifyEmail: "accounts/verify-email/",
    login: "accounts/login/",
    google: "accounts/google/",
    refresh: "accounts/token/refresh/",
    logout: "accounts/logout/",
    profile: "accounts/profile/",
    forgotPassword: "accounts/forgot-password/",
    resetPassword: (uidb64: string, token: string) =>
      `accounts/reset-password/${encodeURIComponent(uidb64)}/${encodeURIComponent(token)}/`,
    changePassword: "accounts/change-password/",
  },
  reviews: {
    submit: "reviews/submit/",
    list: (productId: number) => `products/${productId}/reviews/`,
  },
  inquiries: { contact: "contact/" },
  newsletter: {
    subscribe: "newsletter/subscribe/",
    unsubscribe: "newsletter/unsubscribe/",
  },
  kiko: { chat: "kiko/chat/" },
  siteconfig: { settings: "settings/" },
} as const;
