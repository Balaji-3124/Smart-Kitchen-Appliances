"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { reviewsApi } from "@/lib/api/forms";
import { ApiError } from "@/lib/api/client";

export default function ReviewForm({ productId }: { productId: number }) {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    setError("");
    const form = event.currentTarget;
    const data = new FormData(form);
    try {
      await reviewsApi.submit({
        product: productId,
        rating: Number(data.get("rating")),
        title: String(data.get("title")),
        review: String(data.get("review")),
      });
      setMessage("Your review was submitted and is awaiting moderation.");
      form.reset();
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) {
        setError("Sign in before submitting a review.");
      } else {
        setError(caught instanceof ApiError ? caught.message : "Unable to submit review.");
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-5 max-w-2xl space-y-4 rounded-2xl border border-border bg-surface p-6">
      <label className="block text-sm font-semibold">Rating<select name="rating" required className="mt-2 w-full rounded-xl border border-border px-4 py-3"><option value="">Choose a rating</option>{[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} stars</option>)}</select></label>
      <label className="block text-sm font-semibold">Title<input name="title" required className="mt-2 w-full rounded-xl border border-border px-4 py-3" /></label>
      <label className="block text-sm font-semibold">Review<textarea name="review" required rows={5} className="mt-2 w-full rounded-xl border border-border px-4 py-3" /></label>
      {message && <p role="status" className="text-sm text-green-700">{message}</p>}
      {error && <p role="alert" className="text-sm text-red-700">{error} {error.includes("Sign in") && <Link href="/login" className="font-semibold underline">Sign in</Link>}</p>}
      <button disabled={pending} className="rounded-xl bg-brand px-5 py-3 font-semibold text-white disabled:opacity-60">{pending ? "Submitting..." : "Submit review"}</button>
    </form>
  );
}
