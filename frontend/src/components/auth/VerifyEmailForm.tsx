"use client";

import { useState, type FormEvent } from "react";
import { accountsApi } from "@/lib/api/accounts";
import { ApiError } from "@/lib/api/client";

export default function VerifyEmailForm() {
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
      const response = await accountsApi.verifyEmail({
        email: String(data.get("email")),
        otp: String(data.get("otp")),
      });
      setMessage(response.message);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Unable to verify email.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <label className="block text-sm font-semibold">Email<input name="email" type="email" required className="mt-2 w-full rounded-xl border border-border px-4 py-3" /></label>
      <label className="block text-sm font-semibold">6-digit OTP<input name="otp" inputMode="numeric" pattern="[0-9]{6}" required className="mt-2 w-full rounded-xl border border-border px-4 py-3" /></label>
      {message && <p role="status" className="text-sm text-green-700">{message}</p>}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button disabled={pending} className="w-full rounded-xl bg-brand px-5 py-3 font-semibold text-white disabled:opacity-60">{pending ? "Verifying..." : "Verify email"}</button>
    </form>
  );
}
