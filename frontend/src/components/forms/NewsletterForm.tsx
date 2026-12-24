"use client";

import { useState, type FormEvent } from "react";
import { newsletterApi } from "@/lib/api/forms";
import { ApiError } from "@/lib/api/client";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "pending" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (status === "pending") return;
    setStatus("pending");
    setMessage("");
    try {
      const response = await newsletterApi.subscribe(email);
      setStatus("success");
      setMessage(response.message);
      setEmail("");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof ApiError ? error.message : "Unable to subscribe.");
    }
  }

  return (
    <form onSubmit={submit} className="rounded-2xl bg-foreground p-6 text-white">
      <h2 className="text-2xl font-bold">Kitchen tips in your inbox</h2>
      <p className="mt-2 text-sm text-white/65">Get useful appliance guides and new reviews.</p>
      <label htmlFor="newsletter-email" className="mt-5 block text-sm">Email address</label>
      <div className="mt-2 flex gap-2">
        <input
          id="newsletter-email"
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="min-w-0 flex-1 rounded-xl px-4 py-3 text-foreground"
          placeholder="you@example.com"
        />
        <button disabled={status === "pending"} className="rounded-xl bg-brand px-5 font-semibold disabled:opacity-60">
          {status === "pending" ? "Joining..." : "Join"}
        </button>
      </div>
      {message && (
        <p role="status" className={`mt-3 text-sm ${status === "error" ? "text-red-300" : "text-green-300"}`}>
          {message}
        </p>
      )}
    </form>
  );
}
