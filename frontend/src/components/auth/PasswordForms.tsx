"use client";

import { useState, type FormEvent } from "react";
import { accountsApi } from "@/lib/api/accounts";
import { ApiError } from "@/lib/api/client";

export function ForgotPasswordForm() {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    setError("");
    const data = new FormData(event.currentTarget);
    try {
      const response = await accountsApi.forgotPassword(String(data.get("email")));
      setMessage(response.message);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Unable to request a reset.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <label className="block text-sm font-semibold">Email<input name="email" type="email" required className="mt-2 w-full rounded-xl border border-border px-4 py-3" /></label>
      {message && <p role="status" className="text-sm text-green-700">{message}</p>}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button disabled={pending} className="w-full rounded-xl bg-brand px-5 py-3 font-semibold text-white disabled:opacity-60">{pending ? "Sending..." : "Send reset link"}</button>
    </form>
  );
}

export function ResetPasswordForm({ uidb64, token }: { uidb64: string; token: string }) {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    setError("");
    const data = new FormData(event.currentTarget);
    try {
      const response = await accountsApi.resetPassword(uidb64, token, {
        new_password: String(data.get("new_password")),
        confirm_password: String(data.get("confirm_password")),
      });
      setMessage(response.message);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Unable to reset password.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <label className="block text-sm font-semibold">New password<input name="new_password" type="password" minLength={8} required className="mt-2 w-full rounded-xl border border-border px-4 py-3" /></label>
      <label className="block text-sm font-semibold">Confirm password<input name="confirm_password" type="password" minLength={8} required className="mt-2 w-full rounded-xl border border-border px-4 py-3" /></label>
      {message && <p role="status" className="text-sm text-green-700">{message}</p>}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button disabled={pending} className="w-full rounded-xl bg-brand px-5 py-3 font-semibold text-white disabled:opacity-60">{pending ? "Resetting..." : "Reset password"}</button>
    </form>
  );
}
