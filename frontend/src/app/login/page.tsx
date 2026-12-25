import { Suspense } from "react";
import { AuthPanel } from "@/components/auth/AuthForms";

export default function LoginPage() {
  return (
    <main className="bg-background px-4 py-10 sm:px-6 sm:py-16">
      <section className="mx-auto max-w-[480px] overflow-hidden rounded-[28px] border border-border bg-surface shadow-[0_12px_40px_rgba(78,48,25,0.08)]">
        <div className="h-1.5 bg-brand" />

        <div className="px-5 py-7 sm:px-9 sm:py-9">
          <Suspense
            fallback={
              <p role="status" className="text-sm text-text-secondary">
                Loading account...
              </p>
            }
          >
            <AuthPanel />
          </Suspense>
        </div>
      </section>
    </main>
  );
}