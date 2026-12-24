import { apiRequest } from "./client";
import { endpoints } from "./endpoints";
import type { SiteSettings } from "@/types/api";

export const siteconfigApi = {
  settings: () =>
    apiRequest<SiteSettings>(endpoints.siteconfig.settings, {
      revalidate: 300,
    }),
};
