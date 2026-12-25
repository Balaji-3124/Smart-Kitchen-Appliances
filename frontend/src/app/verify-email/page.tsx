import { Suspense } from "react";
import VerifyEmailForm from "@/components/auth/VerifyEmailForm";

export default function VerifyEmailPage() {
  return (
    <main className="bg-background px-4 py-10 sm:px-6 sm:py-16">
      <section className="mx-auto max-w-[480px] overflow-hidden rounded-[28px] border border-border bg-surface shadow-sm">
        <div className="h-1.5 bg-brand" />

        <div className="px-5 py-7 sm:px-9 sm:py-9">
          <Suspense
            fallback={
              <p role="status" className="text-sm text-text-secondary">
                Loading verification...
              </p>
            }
          >
            <VerifyEmailForm />
          </Suspense>
        </div>
      </section>
    </main>
  );
}