import { apiRequest, saveAuthTokens } from "./client";
import { endpoints } from "./endpoints";
import type { AuthTokens, Profile } from "@/types/api";

export const accountsApi = {
  register: (body: {
    full_name: string;
    email: string;
    password: string;
    confirm_password: string;
    subscribe_newsletter?: boolean;
  }) =>
    apiRequest<{ message: string; email: string }>(
      endpoints.accounts.register,
      {
        method: "POST",
        body,
        cache: "no-store",
      }
    ),

  verifyEmail: (body: { email: string; otp: string }) =>
    apiRequest<{ message: string }>(endpoints.accounts.verifyEmail, {
      method: "POST",
      body,
      cache: "no-store",
    }),

  resendOtp: (email: string) =>
    apiRequest<{ message: string; retry_after: number }>(
      endpoints.accounts.resendOtp,
      {
        method: "POST",
        body: { email },
        cache: "no-store",
      }
    ),

  login: async (body: { email: string; password: string }) => {
    const tokens = await apiRequest<AuthTokens>(endpoints.accounts.login, {
      method: "POST",
      body,
      cache: "no-store",
    });
    saveAuthTokens(tokens);
    return tokens;
  },

  google: async (body: {
    credential: string;
    subscribe_newsletter?: boolean;
  }) => {
    const tokens = await apiRequest<AuthTokens>(endpoints.accounts.google, {
      method: "POST",
      body,
      cache: "no-store",
    });
    saveAuthTokens(tokens);
    return tokens;
  },

  profile: () =>
    apiRequest<Profile>(endpoints.accounts.profile, {
      auth: true,
      cache: "no-store",
    }),

  updateProfile: (body: FormData | Partial<Profile>) =>
    apiRequest<Profile>(endpoints.accounts.profile, {
      method: "PATCH",
      body,
      auth: true,
      cache: "no-store",
    }),
      changePassword: (body: {
    current_password: string;
    new_password: string;
    confirm_password: string;
  }) =>
    apiRequest<{ message: string }>(
      endpoints.accounts.changePassword,
      {
        method: "POST",
        body,
        auth: true,
        cache: "no-store",
      }
    ),

  forgotPassword: (email: string) =>
    apiRequest<{ message: string; retry_after: number }>(
      endpoints.accounts.forgotPassword,
      {
        method: "POST",
        body: { email },
        cache: "no-store",
      }
    ),

  resetPassword: (
    uidb64: string,
    token: string,
    body: { new_password: string; confirm_password: string }
  ) =>
    apiRequest<{ message: string }>(
      endpoints.accounts.resetPassword(uidb64, token),
      { method: "POST", body, cache: "no-store" }
    ),
};