"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { accountsApi } from "@/lib/api/accounts";
import { ApiError } from "@/lib/api/client";

const inputClass =
  "w-full rounded-xl border border-border bg-surface px-4 py-3 text-foreground outline-none transition placeholder:text-text-muted focus:border-brand focus:ring-2 focus:ring-brand/15";

const buttonClass =
  "w-full rounded-xl bg-brand px-5 py-3 font-semibold text-white transition hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

const linkClass =
  "rounded-sm font-semibold text-brand hover:text-brand-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand";

function getError(caught: unknown, fallback: string) {
  return caught instanceof ApiError ? caught.message : fallback;
}

function Notice({
  message,
  error,
}: {
  message?: string;
  error?: string;
}) {
  return (
    <>
      {message && (
        <p
          role="status"
          className="rounded-xl bg-green-50 p-3 text-sm text-green-800"
        >
          {message}
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}
    </>
  );
}

export function ForgotPasswordForm() {
  const emailRef = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [requested, setRequested] = useState(false);
  const [resendAt, setResendAt] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("forgot_password");
      if (!saved) return;

      const data = JSON.parse(saved);

      if (
        typeof data.email !== "string" ||
        typeof data.message !== "string" ||
        !Number.isFinite(data.resendAt)
      ) {
        sessionStorage.removeItem("forgot_password");
        return;
      }

      setEmail(data.email);
      setMessage(data.message);
      setResendAt(data.resendAt);
      setSecondsLeft(
        Math.max(0, Math.ceil((data.resendAt - Date.now()) / 1000))
      );
      setRequested(true);
    } catch {
      // Storage is optional.
    }
  }, []);

  useEffect(() => {
    if (!resendAt) return;

    function tick() {
      setSecondsLeft(
        Math.max(0, Math.ceil((resendAt - Date.now()) / 1000))
      );
    }

    tick();
    const interval = window.setInterval(tick, 250);
    return () => window.clearInterval(interval);
  }, [resendAt]);

  async function sendResetLink() {
    if (pending || Date.now() < resendAt) return;

    const cleanEmail = email.trim();

    if (!cleanEmail || !emailRef.current?.checkValidity()) {
      emailRef.current?.focus();
      return;
    }

    setPending(true);
    setMessage("");
    setError("");

    try {
      const response = await accountsApi.forgotPassword(cleanEmail);
      const wait = Math.max(0, response.retry_after ?? 60);
      const nextResendAt = Date.now() + wait * 1000;

      setEmail(cleanEmail);
      setRequested(true);
      setMessage(response.message);
      setSecondsLeft(wait);
      setResendAt(nextResendAt);

      try {
        sessionStorage.setItem(
          "forgot_password",
          JSON.stringify({
            email: cleanEmail,
            message: response.message,
            resendAt: nextResendAt,
          })
        );
      } catch {
        // Storage failure should not block the request.
      }
    } catch (caught) {
      setError(getError(caught, "Unable to request a reset."));
    } finally {
      setPending(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await sendResetLink();
  }

  function useDifferentEmail() {
    try {
      sessionStorage.removeItem("forgot_password");
    } catch {
      // Storage may be unavailable.
    }

    setEmail("");
    setRequested(false);
    setMessage("");
    setError("");
    setResendAt(0);
    setSecondsLeft(0);

    requestAnimationFrame(() => emailRef.current?.focus());
  }

  return (
    <form onSubmit={submit} aria-busy={pending} className="space-y-5">
      <div>
        <label
          htmlFor="forgot-email"
          className="block text-sm font-semibold text-foreground"
        >
          Email
        </label>

        <input
          ref={emailRef}
          id="forgot-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          readOnly={requested}
          onChange={(event) => setEmail(event.target.value)}
          className={`mt-2 ${inputClass}`}
        />
      </div>

      <Notice message={message} error={error} />

      {!requested ? (
        <button type="submit" disabled={pending} className={buttonClass}>
          {pending ? "Sending..." : "Send reset link"}
        </button>
      ) : (
        <div className="space-y-3 text-sm">
          {secondsLeft > 0 ? (
            <p className="text-text-secondary">
              Resend available in {secondsLeft}s
            </p>
          ) : (
            <button
              type="button"
              disabled={pending}
              onClick={sendResetLink}
              className={`${linkClass} disabled:opacity-60`}
            >
              {pending ? "Sending..." : "Resend reset link"}
            </button>
          )}

          <div>
            <button
              type="button"
              disabled={pending}
              onClick={useDifferentEmail}
              className={`${linkClass} disabled:opacity-60`}
            >
              Use a different email
            </button>
          </div>
        </div>
      )}
    </form>
  );
}

export function ResetPasswordForm({
  uidb64,
  token,
}: {
  uidb64: string;
  token: string;
}) {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const newPassword = String(data.get("new_password") ?? "");
    const confirmPassword = String(data.get("confirm_password") ?? "");

    setError("");

    if (newPassword.length < 8) {
      setError("Use at least 8 characters.");
      form.querySelector<HTMLInputElement>("#new_password")?.focus();
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      form.querySelector<HTMLInputElement>("#confirm_password")?.focus();
      return;
    }

    setPending(true);

    try {
      const response = await accountsApi.resetPassword(uidb64, token, {
        new_password: newPassword,
        confirm_password: confirmPassword,
      });

      setMessage(response.message || "Password reset successfully.");
      form.reset();
      requestAnimationFrame(() => {
        document.getElementById("reset-success-login")?.focus();
      });
    } catch (caught) {
      setError(getError(caught, "Unable to reset password."));
    } finally {
      setPending(false);
    }
  }

  if (message) {
    return (
      <div className="space-y-4 text-center">
        <Notice message={message} />
        <Link
          id="reset-success-login"
          href="/login"
          className={`block ${buttonClass}`}
        >
          Back to login
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} aria-busy={pending} className="space-y-5">
      <div>
        <label
          htmlFor="new_password"
          className="text-sm font-semibold text-foreground"
        >
          New password
        </label>

        <div className="relative mt-2">
          <input
            id="new_password"
            name="new_password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            minLength={8}
            required
            aria-describedby="new-password-hint"
            className={`${inputClass} pr-20`}
          />

          <button
            type="button"
            aria-label={showPassword ? "Hide new password" : "Show new password"}
            aria-pressed={showPassword}
            onClick={() => setShowPassword((value) => !value)}
            className={`absolute inset-y-0 right-4 text-sm ${linkClass}`}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>

        <p id="new-password-hint" className="mt-2 text-xs text-text-secondary">
          Use at least 8 characters.
        </p>
      </div>

      <div>
        <label
          htmlFor="confirm_password"
          className="text-sm font-semibold text-foreground"
        >
          Confirm password
        </label>

        <div className="relative mt-2">
          <input
            id="confirm_password"
            name="confirm_password"
            type={showConfirm ? "text" : "password"}
            autoComplete="new-password"
            minLength={8}
            required
            className={`${inputClass} pr-20`}
          />

          <button
            type="button"
            aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
            aria-pressed={showConfirm}
            onClick={() => setShowConfirm((value) => !value)}
            className={`absolute inset-y-0 right-4 text-sm ${linkClass}`}
          >
            {showConfirm ? "Hide" : "Show"}
          </button>
        </div>
      </div>

      <Notice error={error} />

      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Resetting..." : "Reset password"}
      </button>

      <div className="border-t border-border pt-4 text-center">
        <Link href="/login" className={`text-sm ${linkClass}`}>
          ← Back to login
        </Link>
      </div>
    </form>
  );
}