"use client";

import { useState, type FormEvent } from "react";
import { inquiriesApi } from "@/lib/api/forms";
import { ApiError } from "@/lib/api/client";

export default function ContactForm() {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setError("");
    setMessage("");
    const form = event.currentTarget;
    const data = new FormData(form);
    try {
      await inquiriesApi.contact({
        name: String(data.get("name")),
        email: String(data.get("email")),
        phone: String(data.get("phone") || ""),
        subject: String(data.get("subject")),
        message: String(data.get("message")),
      });
      setMessage("Your inquiry was submitted successfully.");
      form.reset();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Unable to submit.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5 rounded-2xl border border-border bg-surface p-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="text-sm font-semibold">Name<input name="name" required className="mt-2 w-full rounded-xl border border-border px-4 py-3" /></label>
        <label className="text-sm font-semibold">Email<input name="email" type="email" required className="mt-2 w-full rounded-xl border border-border px-4 py-3" /></label>
      </div>
      <label className="block text-sm font-semibold">Phone (optional)<input name="phone" className="mt-2 w-full rounded-xl border border-border px-4 py-3" /></label>
      <label className="block text-sm font-semibold">Subject<input name="subject" required className="mt-2 w-full rounded-xl border border-border px-4 py-3" /></label>
      <label className="block text-sm font-semibold">Message<textarea name="message" required rows={6} className="mt-2 w-full rounded-xl border border-border px-4 py-3" /></label>
      <button disabled={pending} className="rounded-xl bg-brand px-6 py-3 font-semibold text-white disabled:opacity-60">
        {pending ? "Sending..." : "Send inquiry"}
      </button>
      {message && <p role="status" className="text-sm text-green-700">{message}</p>}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </form>
  );
}
