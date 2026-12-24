import VerifyEmailForm from "@/components/auth/VerifyEmailForm";
import { PageShell } from "@/components/ui/PageShell";

export default function VerifyEmailPage() {
  return (
    <PageShell title="Verify your email" intro="Enter the 6-digit OTP sent to your email after registration.">
      <div className="max-w-md rounded-2xl border border-border bg-surface p-6"><VerifyEmailForm /></div>
    </PageShell>
  );
}
