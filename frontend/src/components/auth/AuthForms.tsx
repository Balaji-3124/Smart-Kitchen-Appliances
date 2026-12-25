"use client";

import Script from "next/script";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useEffect,
  useState,
  type FormEvent,
  type InputHTMLAttributes,
} from "react";
import { accountsApi } from "@/lib/api/accounts";
import { ApiError } from "@/lib/api/client";

type GoogleResponse = { credential: string };

type GoogleIdentity = {
  initialize: (options: {
    client_id: string;
    callback: (response: GoogleResponse) => void;
  }) => void;
  renderButton: (
    element: HTMLElement,
    options: {
      theme: string;
      size: string;
      text: string;
      shape: string;
      width: number;
    }
  ) => void;
};

declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdentity } };
  }
}

const inputClass =
  "w-full rounded-xl border border-[#E4DACE] bg-white px-4 py-3 text-[#29231F] outline-none transition focus:border-[#E85629] focus:ring-2 focus:ring-[#E85629]/15";

const buttonClass =
  "w-full rounded-xl bg-[#E85629] px-5 py-3 font-semibold text-white transition hover:bg-[#C8431C] disabled:cursor-not-allowed disabled:opacity-60";

function errorMessage(caught: unknown, fallback: string) {
  return caught instanceof ApiError ? caught.message : fallback;
}

function Field({
  label,
  error,
  password = false,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  password?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const id = props.id ?? props.name;

  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold text-[#29231F]">
        {label}
      </label>
      <div className="relative">
        <input
          {...props}
          id={id}
          type={password ? (visible ? "text" : "password") : props.type}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`${inputClass} ${password ? "pr-12" : ""} ${error ? "border-red-500" : ""}`}
        />
        {password && (
          <button
            type="button"
            aria-label={visible ? `Hide ${label}` : `Show ${label}`}
            aria-pressed={visible}
            onClick={() => setVisible(!visible)}
            className="absolute inset-y-0 right-0 flex items-center px-3 text-[#6B625B] hover:text-[#E85629]"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
              <circle cx="12" cy="12" r="3" />
              {visible && <path d="M3 3l18 18" />}
            </svg>
          </button>
        )}
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

function Notice({ error, message }: { error?: string; message?: string }) {
  return (
    <>
      {error && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-800">
          {message}
        </p>
      )}
    </>
  );
}

function GoogleButton({ onError }: { onError: (message: string) => void }) {
  const router = useRouter();
  const [loaded, setLoaded] = useState(false);
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  useEffect(() => {
    const google = window.google?.accounts.id;
    const container = document.getElementById("google-auth-button");
    if (!loaded || !google || !clientId || !container) return;

    google.initialize({
      client_id: clientId,
      callback: async ({ credential }) => {
        try {
          await accountsApi.google({ credential });
          router.push("/");
          router.refresh();
        } catch (caught) {
          onError(errorMessage(caught, "Google sign-in failed. Please try again."));
        }
      },
    });

    container.replaceChildren();
    google.renderButton(container, {
      theme: "outline",
      size: "large",
      text: "continue_with",
      shape: "rectangular",
      width: Math.min(container.clientWidth || 320, 400),
    });
  }, [loaded, clientId, router, onError]);

  if (!clientId) {
    return <p className="text-sm text-red-700">Google Client ID is not configured.</p>;
  }

  return (
    <>
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onReady={() => setLoaded(true)}
        onError={() => onError("Unable to load Google sign-in. Please try again.")}
      />
      <div id="google-auth-button" className="flex min-h-10 w-full justify-center" />
    </>
  );
}

type Mode = "login" | "register";
type Errors = Record<string, string>;

function AccountForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [fields, setFields] = useState<Errors>({});
  const register = mode === "register";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("full_name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");
    const confirm = String(data.get("confirm_password") ?? "");
    const next: Errors = {};

    if (register && !name) next.full_name = "Enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.email = "Enter a valid email address.";
    }
    if (!password) next.password = "Enter your password.";
    else if (register && password.length < 8) {
      next.password = "Use at least 8 characters.";
    }
    if (register && (!confirm || confirm !== password)) {
      next.confirm_password = "Passwords must match.";
    }

    setFields(next);
    setError("");
    setMessage("");
    if (Object.keys(next).length) return;

    setPending(true);
    try {
if (register) {
  await accountsApi.register({
    full_name: name,
    email,
    password,
    confirm_password: confirm,
    subscribe_newsletter: data.get("newsletter") === "on",
  });

  router.replace(`/verify-email?email=${encodeURIComponent(email)}`);
  return;
} else {
        await accountsApi.login({ email, password });
        router.push("/");
        router.refresh();
      }
    } catch (caught) {
      setError(errorMessage(caught, register ? "Unable to create account." : "Unable to sign in."));
    } finally {
      setPending(false);
    }
  }

  return (
    <form noValidate onSubmit={submit} className="space-y-4">
      {register && (
        <Field
          label="Full name"
          name="full_name"
          autoComplete="name"
          placeholder="Your full name"
          error={fields.full_name}
        />
      )}
      <Field
        label="Email address"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        error={fields.email}
      />
      <Field
        label="Password"
        name="password"
        password
        autoComplete={register ? "new-password" : "current-password"}
        placeholder={register ? "At least 8 characters" : "Enter your password"}
        error={fields.password}
      />
      {register ? (
        <>
          <Field
            label="Confirm password"
            name="confirm_password"
            password
            autoComplete="new-password"
            placeholder="Re-enter your password"
            error={fields.confirm_password}
          />
          <label className="flex items-start gap-3 text-sm text-[#6B625B]">
            <input name="newsletter" type="checkbox" className="mt-1 accent-[#E85629]" />
            Subscribe to kitchen tips
          </label>
        </>
      ) : (
        <div className="text-right">
          <Link href="/forgot-password" className="text-sm font-semibold text-[#C8431C] hover:underline">
            Forgot password?
          </Link>
        </div>
      )}
      <Notice error={error} message={message} />
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending
          ? register ? "Creating account..." : "Signing in..."
          : register ? "Create account" : "Sign in"}
      </button>
    </form>
  );
}

export function AuthPanel() {
  const params = useSearchParams();

const requestedMode = params.get("mode") === "register"
  ? "register"
  : "login";

const [mode, setMode] = useState<Mode>(requestedMode);

useEffect(() => {
  setMode(requestedMode);
}, [requestedMode]);

  const [googleError, setGoogleError] = useState("");

  function changeMode(next: Mode) {
    setMode(next);
    setGoogleError("");
  }

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight text-[#29231F]">
        {mode === "login" ? "Welcome back" : "Create an account"}
      </h1>
      <p className="mt-2 text-sm leading-6 text-[#6B625B]">
        {mode === "login"
          ? "Sign in to manage your profile and share appliance reviews."
          : "Join Smart Kitchen to share reviews and manage your profile."}
      </p>

      <div className="my-6 grid grid-cols-2 gap-1 rounded-xl bg-[#FAF7EF] p-1">
        {(["login", "register"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            aria-pressed={mode === tab}
            onClick={() => changeMode(tab)}
            className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
              mode === tab
                ? "bg-white text-[#C8431C] shadow-sm"
                : "text-[#6B625B] hover:text-[#C8431C]"
            }`}
          >
            {tab === "login" ? "Sign in" : "Create account"}
          </button>
        ))}
      </div>

      <GoogleButton onError={setGoogleError} />
      <div className="mt-5">
        <Notice error={googleError} />
      </div>
      <div className="my-5 flex items-center gap-3 text-xs font-medium text-[#6B625B]">
        <span className="h-px flex-1 bg-[#EDE5DA]" />
        OR CONTINUE WITH EMAIL
        <span className="h-px flex-1 bg-[#EDE5DA]" />
      </div>
      <AccountForm key={mode} mode={mode} />
    </>
  );
}

export function LoginForm() {
  return <AccountForm mode="login" />;
}

export function RegisterForm() {
  return <AccountForm mode="register" />;
}

export function ForgotPasswordForm() {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPending(true);
    setMessage("");
    setError("");
    try {
      const response = await accountsApi.forgotPassword(String(data.get("email")));
      setMessage(response.message);
    } catch (caught) {
      setError(errorMessage(caught, "Unable to request a reset."));
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Email" name="email" type="email" required autoComplete="email" />
      <Notice error={error} message={message} />
      <button disabled={pending} className={buttonClass}>
        {pending ? "Sending..." : "Send reset link"}
      </button>
    </form>
  );
}

export function ResetPasswordForm({ uidb64, token }: { uidb64: string; token: string }) {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [fieldError, setFieldError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const password = String(data.get("new_password"));
    const confirm = String(data.get("confirm_password"));
    setMessage("");
    setError("");
    setFieldError("");
    if (password.length < 8 || password !== confirm) {
      setFieldError("Use at least 8 characters and make sure passwords match.");
      return;
    }
    setPending(true);
    try {
      const response = await accountsApi.resetPassword(uidb64, token, {
        new_password: password,
        confirm_password: confirm,
      });
      setMessage(response.message);
    } catch (caught) {
      setError(errorMessage(caught, "Unable to reset password."));
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="New password" name="new_password" password required autoComplete="new-password" />
      <Field label="Confirm password" name="confirm_password" password required autoComplete="new-password" error={fieldError} />
      <Notice error={error} message={message} />
      <button disabled={pending} className={buttonClass}>
        {pending ? "Resetting..." : "Reset password"}
      </button>
    </form>
  );
}