"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import { logoutLocal } from "@/lib/api/client";

export default function LogoutConfirm() {
  const dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();

  function logout() {
    dialog.current?.close();
    logoutLocal();
    window.dispatchEvent(new Event("ska-auth-changed"));
    router.push("/login");
    router.refresh();
  }

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="w-full rounded-xl border border-border px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:border-red-300 hover:text-red-700"
      >
        Sign Out
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="logout-title"
        className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-sm rounded-3xl border border-border bg-surface p-6 text-foreground shadow-xl backdrop:bg-black/45"
      >
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
          </svg>
        </div>
        <h2 id="logout-title" className="text-xl font-bold">Sign out?</h2>
        <p className="mt-2 text-sm leading-relaxed text-text-secondary">
          Are you sure you want to sign out of your account?
        </p>
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            autoFocus
            onClick={() => dialog.current?.close()}
            className="flex-1 rounded-xl border border-border px-4 py-3 text-sm font-semibold"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={logout}
            className="flex-1 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white"
          >
            Sign Out
          </button>
        </div>
      </dialog>
    </>
  );
}