import { Suspense } from "react";
import VerifyEmailForm from "@/components/auth/VerifyEmailForm";

export default function VerifyEmailPage() {
  return (
    <main className="bg-[#FAF7EF] px-4 py-10 sm:px-6 sm:py-16">
      <section className="mx-auto max-w-[480px] overflow-hidden rounded-[28px] border border-[#E8DED0] bg-white shadow-[0_12px_40px_rgba(78,48,25,0.08)]">
        <div className="h-1.5 bg-[#E85629]" />
        <div className="px-5 py-7 sm:px-9 sm:py-9">
          <Suspense fallback={<p>Loading verification...</p>}>
            <VerifyEmailForm />
          </Suspense>
        </div>
      </section>
    </main>
  );
}