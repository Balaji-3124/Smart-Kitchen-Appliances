import Link from "next/link";
import { ForgotPasswordForm } from "@/components/auth/PasswordForms";

export default function ForgotPasswordPage() {
  return (
    <main className="flex items-start justify-center px-4 pb-12 pt-6 sm:pt-10">
      <section className="w-full max-w-md overflow-hidden rounded-2xl border border-border border-t-4 border-t-brand bg-surface p-6 shadow-sm sm:p-8">
        <div className="mb-5 flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-6 w-6"
            >
              <rect x="4" y="10" width="16" height="11" rx="2" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              <path d="M12 14v3" />
            </svg>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Forgot password?
          </h1>
        </div>

        <p className="mb-6 text-sm leading-6 text-text-secondary">
          Enter your registered email to request a password reset link.
        </p>

        <ForgotPasswordForm />

        <div className="mt-6 border-t border-border pt-5 text-center">
          <Link
            href="/login"
            className="rounded-sm text-sm font-semibold text-brand hover:text-brand-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            ← Back to login
          </Link>
        </div>
      </section>
    </main>
  );
}