"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { accountsApi } from "@/lib/api/accounts";
import { ApiError } from "@/lib/api/client";

export function LoginForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const data = new FormData(event.currentTarget);
    try {
      await accountsApi.login({
        email: String(data.get("email")),
        password: String(data.get("password")),
      });
      router.push("/profile");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Unable to log in.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <label className="block text-sm font-semibold">Email<input name="email" type="email" required className="mt-2 w-full rounded-xl border border-border px-4 py-3" /></label>
      <label className="block text-sm font-semibold">Password<input name="password" type="password" required className="mt-2 w-full rounded-xl border border-border px-4 py-3" /></label>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button disabled={pending} className="w-full rounded-xl bg-brand px-5 py-3 font-semibold text-white disabled:opacity-60">
        {pending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}

export function RegisterForm() {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    setMessage("");
    const form = event.currentTarget;
    const data = new FormData(form);
    try {
      const response = await accountsApi.register({
        full_name: String(data.get("full_name")),
        email: String(data.get("email")),
        password: String(data.get("password")),
        confirm_password: String(data.get("confirm_password")),
        subscribe_newsletter: data.get("newsletter") === "on",
      });
      setMessage(response.message);
      form.reset();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Unable to register.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <label className="block text-sm font-semibold">Full name<input name="full_name" required className="mt-2 w-full rounded-xl border border-border px-4 py-3" /></label>
      <label className="block text-sm font-semibold">Email<input name="email" type="email" required className="mt-2 w-full rounded-xl border border-border px-4 py-3" /></label>
      <label className="block text-sm font-semibold">Password<input name="password" type="password" minLength={8} required className="mt-2 w-full rounded-xl border border-border px-4 py-3" /></label>
      <label className="block text-sm font-semibold">Confirm password<input name="confirm_password" type="password" minLength={8} required className="mt-2 w-full rounded-xl border border-border px-4 py-3" /></label>
      <label className="flex gap-3 text-sm"><input name="newsletter" type="checkbox" />Subscribe to kitchen tips</label>
      {message && <p role="status" className="text-sm text-green-700">{message}</p>}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button disabled={pending} className="w-full rounded-xl bg-brand px-5 py-3 font-semibold text-white disabled:opacity-60">
        {pending ? "Creating account..." : "Create account"}
      </button>
    </form>
  );
}
