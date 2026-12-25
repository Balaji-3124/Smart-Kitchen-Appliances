import { ResetPasswordForm } from "@/components/auth/PasswordForms";

export default async function ResetPasswordPage({
  params,
}: {
  params: Promise<{ uidb64: string; token: string }>;
}) {
  const { uidb64, token } = await params;

  return (
    <main className="flex min-h-[60vh] items-center justify-center px-4 py-10 sm:py-16">
      <section className="w-full max-w-md overflow-hidden rounded-2xl border border-border border-t-4 border-t-brand bg-surface p-6 shadow-sm sm:p-8">
        <div className="mb-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-6 w-6"
                aria-hidden="true"
              >
                <rect x="5" y="10" width="14" height="11" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
              </svg>
            </span>

            <h1 className="text-2xl font-bold text-foreground">
              Reset password
            </h1>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-text-secondary">
            Enter and confirm your new password to regain access to your account.
          </p>
        </div>

        <ResetPasswordForm uidb64={uidb64} token={token} />
      </section>
    </main>
  );
}