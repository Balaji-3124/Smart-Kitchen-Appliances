import Link from "next/link";
import ChangePasswordForm from "@/components/auth/ChangePasswordForm";

export default function ChangePasswordPage() {
  return (
    <main className="px-4 pb-12 pt-6 sm:px-6 sm:pt-10">
      <div className="mx-auto w-full max-w-6xl">
        <nav
          aria-label="Breadcrumb"
          className="mb-4 ml-4 flex flex-wrap items-center gap-2 text-sm text-text-secondary sm:ml-20 lg:ml-54"
        >
          <Link href="/" className="hover:text-brand">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/profile" className="hover:text-brand">
            Profile
          </Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="font-semibold text-brand">
            Change password
          </span>
        </nav>

        <header className="mb-6 ml-4 sm:ml-20 lg:ml-54">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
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
            </span>

            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Change password
            </h1>
          </div>

          <p className="mt-3 text-sm leading-6 text-text-secondary ml-0 sm:ml-0 lg:ml-15">
            Enter your current password and choose a new password.
          </p>
        </header>

        <section className="mx-auto w-full max-w-md rounded-2xl border border-border border-t-4 border-t-brand bg-surface p-6 shadow-sm sm:p-8">
          <ChangePasswordForm />

          <div className="mt-6 border-t border-border pt-5 text-center">
            <Link
              href="/profile"
              className="text-sm font-semibold text-brand hover:underline"
            >
              ← Back to profile
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}