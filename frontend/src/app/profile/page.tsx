"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { accountsApi } from "@/lib/api/accounts";
import { logoutLocal, ApiError } from "@/lib/api/client";
import type { Profile } from "@/types/api";
import { PageShell } from "@/components/ui/PageShell";

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile>();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    accountsApi.profile().then(setProfile).catch((caught) => {
      setError(caught instanceof ApiError ? caught.message : "Unable to load profile.");
    });
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");
    const data = new FormData(event.currentTarget);
    try {
      const updated = await accountsApi.updateProfile(data);
      setProfile(updated);
      setMessage("Profile updated.");
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Unable to update profile.");
    }
  }

  function logout() {
    logoutLocal();
    router.push("/login");
    router.refresh();
  }

  return (
    <PageShell title="Your profile">
      {!profile && !error && <p>Loading profile...</p>}
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {profile && (
        <form onSubmit={submit} className="max-w-md space-y-5 rounded-2xl border border-border bg-surface p-6">
          <label className="block text-sm font-semibold">Phone<input name="phone" defaultValue={profile.phone} className="mt-2 w-full rounded-xl border border-border px-4 py-3" /></label>
          <label className="block text-sm font-semibold">Profile picture<input name="profile_picture" type="file" accept="image/*" className="mt-2 w-full" /></label>
          {message && <p role="status" className="text-sm text-green-700">{message}</p>}
          <button className="rounded-xl bg-brand px-5 py-3 font-semibold text-white">Save profile</button>
          <button type="button" onClick={logout} className="ml-3 rounded-xl border border-border px-5 py-3">Sign out</button>
        </form>
      )}
    </PageShell>
  );
}
