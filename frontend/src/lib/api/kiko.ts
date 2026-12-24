import { apiRequest } from "./client";
import { endpoints } from "./endpoints";
import type { KikoResponse } from "@/types/api";

export const kikoApi = {
  chat: (body: {
    message: string;
    conversation_id?: string;
    conversation_token?: string;
  }) =>
    apiRequest<KikoResponse>(endpoints.kiko.chat, {
      method: "POST",
      body,
      cache: "no-store",
    }),
};
