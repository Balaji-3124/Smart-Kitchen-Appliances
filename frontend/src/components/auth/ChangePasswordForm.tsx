"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { accountsApi } from "@/lib/api/accounts";
import { ApiError, logoutLocal } from "@/lib/api/client";

const inputClass =
  "mt-2 w-full rounded-xl border border-border bg-background py-3 pl-4 pr-12 text-sm text-foreground focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";

type PasswordFieldProps = {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: "current-password" | "new-password";
  disabled: boolean;
};

function PasswordField({
  label,
  name,
  value,
  onChange,
  autoComplete,
  disabled,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (disabled) setVisible(false);
  }, [disabled]);

  return (
    <div>
      <label
        htmlFor={name}
        className="block text-sm font-semibold text-foreground"
      >
        {label}
      </label>

      <div className="relative">
        <input
          id={name}
          name={name}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          required
          disabled={disabled}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={`Enter ${label.toLowerCase()}`}
          className={inputClass}
        />

        <button
          type="button"
          disabled={disabled}
          aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
          aria-pressed={visible}
          onClick={() => setVisible((previous) => !previous)}
          className="absolute right-3 top-1/2 mt-1 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-text-secondary hover:text-brand"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5"
          >
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
            <circle cx="12" cy="12" r="3" />
            {visible && <path d="M3 3l18 18" />}
          </svg>
        </button>
      </div>
    </div>
  );
}

export default function ChangePasswordForm() {
  const router = useRouter();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    function resetForm() {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setError("");
      setPending(false);
    }

    function handlePageShow(event: PageTransitionEvent) {
      if (event.persisted) resetForm();
    }

    window.addEventListener("pagehide", resetForm);
    window.addEventListener("pageshow", handlePageShow);

    return () => {
      window.removeEventListener("pagehide", resetForm);
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    setError("");

    if (!currentPassword) {
      setError("Enter your current password.");
      return;
    }

    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }

    if (currentPassword === newPassword) {
      setError("New password must be different from your current password.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    setPending(true);

    try {
      await accountsApi.changePassword({
        current_password: currentPassword,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      logoutLocal();
      router.replace("/login");
      router.refresh();
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Unable to change password. Please try again."
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      aria-busy={pending}
      className="space-y-5"
    >
      <div>
        <PasswordField
          label="Current password"
          name="current_password"
          value={currentPassword}
          onChange={setCurrentPassword}
          autoComplete="current-password"
          disabled={pending}
        />

        <div className="mt-2 text-right">
          <Link
            href="/forgot-password"
            className="text-sm font-semibold text-brand hover:underline"
          >
            Forgot password?
          </Link>
        </div>
      </div>

      <div>
        <PasswordField
          label="New password"
          name="new_password"
          value={newPassword}
          onChange={setNewPassword}
          autoComplete="new-password"
          disabled={pending}
        />

        <p className="mt-1.5 text-xs text-text-secondary">
          At least 8 characters.
        </p>
      </div>

      <PasswordField
        label="Confirm new password"
        name="confirm_password"
        value={confirmPassword}
        onChange={setConfirmPassword}
        autoComplete="new-password"
        disabled={pending}
      />

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Changing password..." : "Change password"}
      </button>
    </form>
  );
}