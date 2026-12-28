"use client";

import Script from "next/script";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type InputHTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { accountsApi } from "@/lib/api/accounts";
import { ApiError } from "@/lib/api/client";

type GoogleResponse = {
  credential: string;
};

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
    google?: {
      accounts: {
        id: GoogleIdentity;
      };
    };
  }
}

type Mode = "login" | "register";
type Errors = Record<string, string>;

const inputClass =
  "w-full rounded-xl border border-border bg-surface px-4 py-3 text-foreground outline-none transition placeholder:text-text-muted focus:border-brand focus:ring-2 focus:ring-brand/15";

const buttonClass =
  "w-full rounded-xl bg-brand px-5 py-3 font-semibold text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2";

const linkClass =
  "font-semibold text-brand hover:text-brand-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand";

function errorMessage(caught: unknown, fallback: string) {
  return caught instanceof ApiError ? caught.message : fallback;
}

function focusFirstError(form: HTMLFormElement, errors: Errors) {
  const firstName = Object.keys(errors)[0];
  if (!firstName) return;

  requestAnimationFrame(() => {
    const field = form.elements.namedItem(firstName);
    if (field instanceof HTMLElement) field.focus();
  });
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
  const generatedId = useId();
  const id = props.id ?? props.name ?? generatedId;

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-semibold text-foreground"
      >
        {label}
      </label>

      <div className="relative">
        <input
          {...props}
          id={id}
          type={password ? (visible ? "text" : "password") : props.type}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`${inputClass} ${password ? "pr-12" : ""} ${
            error ? "border-red-500 focus:border-red-500" : ""
          }`}
        />

        {password && (
          <button
            type="button"
            aria-label={visible ? `Hide ${label}` : `Show ${label}`}
            aria-pressed={visible}
            onClick={() => setVisible((previous) => !previous)}
            className="absolute inset-y-0 right-0 flex items-center rounded-r-xl px-3 text-text-secondary hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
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
              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
              {visible && <path d="M3 3l18 18" />}
            </svg>
          </button>
        )}
      </div>

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 text-sm text-red-700"
        >
          {error}
        </p>
      )}
    </div>
  );
}

function Notice({
  error,
  message,
}: {
  error?: string;
  message?: string;
}) {
  return (
    <>
      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}
      {message && (
        <p
          role="status"
          className="rounded-xl bg-green-50 p-3 text-sm text-green-800"
        >
          {message}
        </p>
      )}
    </>
  );
}

function GoogleButton({
  onError,
}: {
  onError: (message: string) => void;
}) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  useEffect(() => {
    const google = window.google?.accounts.id;
    const container = containerRef.current;
    if (!loaded || !google || !clientId || !container) return;

    google.initialize({
      client_id: clientId,
      callback: async ({ credential }) => {
        try {
          await accountsApi.google({ credential });
          router.replace("/");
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

    return () => container.replaceChildren();
  }, [loaded, clientId, router, onError]);

  if (!clientId) {
    return (
      <p role="alert" className="text-sm text-red-700">
        Google Client ID is not configured.
      </p>
    );
  }

  return (
    <>
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onReady={() => setLoaded(true)}
        onError={() => onError("Unable to load Google sign-in. Please try again.")}
      />
      <div ref={containerRef} className="flex min-h-10 w-full justify-center" />
    </>
  );
}

function AccountForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Errors>({});
  const [formKey, setFormKey] = useState(0);
  const register = mode === "register";

  useEffect(() => {
    function clearForm() {
      formRef.current?.reset();
      setFields({});
      setError("");
      setPending(false);
      setFormKey((key) => key + 1);
    }

    function handlePageShow(event: PageTransitionEvent) {
      if (event.persisted) clearForm();
    }

    window.addEventListener("pagehide", clearForm);
    window.addEventListener("pageshow", handlePageShow);
    return () => {
      window.removeEventListener("pagehide", clearForm);
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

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

    if (!password) {
      next.password = "Enter your password.";
    } else if (register && password.length < 8) {
      next.password = "Use at least 8 characters.";
    }

    if (register && (!confirm || confirm !== password)) {
      next.confirm_password = "Passwords must match.";
    }

    setFields(next);
    setError("");

    if (Object.keys(next).length) {
      focusFirstError(form, next);
      return;
    }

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

        form.reset();
        setFormKey((key) => key + 1);
        router.replace(`/verify-email?email=${encodeURIComponent(email)}`);
      } else {
        await accountsApi.login({ email, password });
        form.reset();
        setFormKey((key) => key + 1);
        router.replace("/");
        router.refresh();
      }
    } catch (caught) {
      setError(
        errorMessage(caught, register ? "Unable to create account." : "Unable to sign in.")
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      key={formKey}
      ref={formRef}
      noValidate
      onSubmit={submit}
      aria-busy={pending}
      className="space-y-4"
    >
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
        autoComplete={register ? "email" : "username"}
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
          <label className="flex items-start gap-3 text-sm text-text-secondary">
            <input
              name="newsletter"
              type="checkbox"
              className="mt-1 accent-brand focus-visible:outline-brand"
            />
            Subscribe to kitchen tips
          </label>
        </>
      ) : (
        <div className="text-right">
          <Link href="/forgot-password" className={`text-sm ${linkClass}`}>
            Forgot password?
          </Link>
        </div>
      )}

      <Notice error={error} />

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
  const router = useRouter();
  const loginTabRef = useRef<HTMLButtonElement>(null);
  const registerTabRef = useRef<HTMLButtonElement>(null);
  const mode: Mode = params.get("mode") === "register" ? "register" : "login";
  const [googleError, setGoogleError] = useState("");

  function changeMode(next: Mode) {
    setGoogleError("");
    if (next === mode) return;

    const nextParams = new URLSearchParams(params.toString());
    if (next === "register") nextParams.set("mode", "register");
    else nextParams.delete("mode");

    const query = nextParams.toString();
    router.replace(query ? `/login?${query}` : "/login", { scroll: false });
  }

  function focusTab(next: Mode) {
    (next === "login" ? loginTabRef : registerTabRef).current?.focus();
  }

  function handlePanelKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (
      event.defaultPrevented || !event.altKey || event.ctrlKey ||
      event.metaKey || event.shiftKey || event.repeat
    ) return;

    if (event.code !== "Digit1" && event.code !== "Digit2") return;
    event.preventDefault();
    const next: Mode = event.code === "Digit1" ? "login" : "register";
    changeMode(next);
    focusTab(next);
  }

  function handleTabKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>) {
    let next: Mode;
    switch (event.key) {
      case "ArrowLeft":
      case "ArrowRight":
        next = mode === "login" ? "register" : "login";
        break;
      case "Home":
        next = "login";
        break;
      case "End":
        next = "register";
        break;
      default:
        return;
    }
    event.preventDefault();
    changeMode(next);
    focusTab(next);
  }

  return (
    <div onKeyDown={handlePanelKeyDown}>
      <h1 className="text-3xl font-bold tracking-tight text-foreground">
        {mode === "login" ? "Welcome back" : "Create an account"}
      </h1>
      <p className="mt-2 text-sm leading-6 text-text-secondary">
        {mode === "login"
          ? "Sign in to manage your profile and share appliance reviews."
          : "Join Smart Kitchen to share reviews and manage your profile."}
      </p>

      <div
        role="tablist"
        aria-label="Account mode"
        className="my-6 grid grid-cols-2 gap-1 rounded-xl bg-background p-1"
      >
        {(["login", "register"] as const).map((tab) => (
          <button
            key={tab}
            ref={tab === "login" ? loginTabRef : registerTabRef}
            id={`auth-tab-${tab}`}
            type="button"
            role="tab"
            aria-selected={mode === tab}
            aria-controls="auth-tab-panel"
            aria-keyshortcuts={tab === "login" ? "Alt+1" : "Alt+2"}
            tabIndex={mode === tab ? 0 : -1}
            title={tab === "login" ? "Sign in (Alt + 1)" : "Create account (Alt + 2)"}
            onClick={() => changeMode(tab)}
            onKeyDown={handleTabKeyDown}
            className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
              mode === tab
                ? "bg-surface text-brand shadow-sm"
                : "text-text-secondary hover:text-brand"
            }`}
          >
            {tab === "login" ? "Sign in" : "Create account"}
          </button>
        ))}
      </div>

      <div
        id="auth-tab-panel"
        role="tabpanel"
        aria-labelledby={`auth-tab-${mode}`}
      >
        <GoogleButton onError={setGoogleError} />
        {googleError && (
          <div className="mt-5">
            <Notice error={googleError} />
          </div>
        )}
        <div className="my-5 flex items-center gap-3 text-xs font-medium text-text-secondary">
          <span className="h-px flex-1 bg-border" />
          OR CONTINUE WITH EMAIL
          <span className="h-px flex-1 bg-border" />
        </div>
        <AccountForm key={mode} mode={mode} />
      </div>
    </div>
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
    if (pending) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "").trim();
    setPending(true);
    setMessage("");
    setError("");

    try {
      const response = await accountsApi.forgotPassword(email);
      setMessage(response.message);
    } catch (caught) {
      setError(errorMessage(caught, "Unable to request a reset."));
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} aria-busy={pending} className="space-y-4">
      <Field
        label="Email"
        name="email"
        type="email"
        required
        autoComplete="email"
      />
      <Notice error={error} message={message} />
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Sending..." : "Send reset link"}
      </button>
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
  const [fields, setFields] = useState<Errors>({});

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || message) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const password = String(data.get("new_password") ?? "");
    const confirm = String(data.get("confirm_password") ?? "");
    const next: Errors = {};

    setError("");
    if (password.length < 8) next.new_password = "Use at least 8 characters.";
    if (!confirm || password !== confirm) {
      next.confirm_password = "Passwords must match.";
    }
    setFields(next);
    if (Object.keys(next).length) {
      focusFirstError(form, next);
      return;
    }

    setPending(true);
    try {
      const response = await accountsApi.resetPassword(uidb64, token, {
        new_password: password,
        confirm_password: confirm,
      });
      form.reset();
      setMessage(response.message || "Password reset successfully.");
    } catch (caught) {
      setError(errorMessage(caught, "Unable to reset password."));
    } finally {
      setPending(false);
    }
  }

  if (message) {
    return (
      <div className="space-y-4">
        <Notice message={message} />
        <Link href="/login" className={`block text-center ${buttonClass}`}>
          Back to login
        </Link>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={submit}
      aria-busy={pending}
      className="space-y-4"
    >
      <Field
        label="New password"
        name="new_password"
        password
        autoComplete="new-password"
        error={fields.new_password}
      />
      <Field
        label="Confirm password"
        name="confirm_password"
        password
        autoComplete="new-password"
        error={fields.confirm_password}
      />
      <Notice error={error} />
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Resetting..." : "Reset password"}
      </button>
    </form>
  );
}